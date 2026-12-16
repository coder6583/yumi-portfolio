import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./BlogAdminEditor.module.css";
import { saveBlog } from "@/functions/firestore/saveBlog";
import {
  BlogData,
  getBlogs,
  isPublished,
} from "@/functions/firestore/getBlogs";
import { deleteBlog } from "@/functions/firestore/deleteBlog";
import { uploadImage } from "@/functions/uploadImage";
import { Image } from "@chakra-ui/react";

export default function BlogAdminEditor(): JSX.Element {
  const [title, setTitle] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [content, setContent] = useState("");

  // The post being edited: null until it has been saved once.
  const [blogId, setBlogId] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  const [date, setDate] = useState<number | null>(null);

  const [posts, setPosts] = useState<BlogData[]>([]);
  const [saving, setSaving] = useState<"draft" | "publish" | "delete" | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── formatting helpers ──────────────────────────────────────────

  // Replace content and put the cursor/selection back in the textarea.
  function applyEdit(next: string, selStart: number, selEnd: number) {
    setContent(next);
    requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(selStart, selEnd);
    });
  }

  function getSelection() {
    const textarea = textareaRef.current;
    return {
      start: textarea?.selectionStart ?? content.length,
      end: textarea?.selectionEnd ?? content.length,
    };
  }

  // Wrap the selected text, e.g. **bold**. With nothing selected,
  // inserts a placeholder and selects it so it can be typed over.
  function wrapSelection(marker: string, placeholder: string) {
    const { start, end } = getSelection();
    const selected = content.slice(start, end) || placeholder;
    const next =
      content.slice(0, start) + marker + selected + marker + content.slice(end);
    const innerStart = start + marker.length;
    applyEdit(next, innerStart, innerStart + selected.length);
  }

  const BLOCK_PREFIX = /^(#{1,6} |> |- |\d+\. )/;

  // Add a prefix (heading, list, quote) to every selected line.
  // Clicking again on lines that already have it removes it.
  function prefixLines(kind: "h2" | "h3" | "ul" | "ol" | "quote") {
    const { start, end } = getSelection();
    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    let lineEnd = content.indexOf("\n", end);
    if (lineEnd === -1) lineEnd = content.length;

    const lines = content.slice(lineStart, lineEnd).split("\n");
    const prefixFor = (i: number) =>
      ({ h2: "## ", h3: "### ", ul: "- ", ol: `${i + 1}. `, quote: "> " })[
        kind
      ];
    const hasPrefix = (line: string) =>
      kind === "ol" ? /^\d+\. /.test(line) : line.startsWith(prefixFor(0));

    const nonEmpty = lines.filter((l) => l.trim() !== "");
    const removing = nonEmpty.length > 0 && nonEmpty.every(hasPrefix);

    const newLines = lines.map((line, i) => {
      const stripped = line.replace(BLOCK_PREFIX, "");
      if (removing) return stripped;
      if (line.trim() === "" && lines.length > 1) return line;
      return prefixFor(i) + stripped;
    });

    const replaced = newLines.join("\n");
    const next =
      content.slice(0, lineStart) + replaced + content.slice(lineEnd);
    applyEdit(next, lineStart + replaced.length, lineStart + replaced.length);
  }

  function insertLink() {
    const { start, end } = getSelection();
    const url = window.prompt("リンク先のURLを入力してください", "https://");
    if (!url || url === "https://") return;
    const text = content.slice(start, end) || "リンク";
    const snippet = `[${text}](${url})`;
    const next = content.slice(0, start) + snippet + content.slice(end);
    // Select the link text so it can be typed over
    applyEdit(next, start + 1, start + 1 + text.length);
  }

  function insertDivider() {
    const { start, end } = getSelection();
    const snippet = "\n\n---\n\n";
    const next = content.slice(0, start) + snippet + content.slice(end);
    const pos = start + snippet.length;
    applyEdit(next, pos, pos);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    if (e.key === "b") {
      e.preventDefault();
      wrapSelection("**", "太字");
    }
  }

  async function handleThumbnailSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingThumbnail(true);
    try {
      setThumbnail(await uploadImage(file, "blog"));
    } catch (err) {
      console.error(err);
      alert("サムネイルのアップロードに失敗しました");
    } finally {
      setUploadingThumbnail(false);
    }
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    // Remember the cursor position before the upload starts
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? content.length;
    const end = textarea?.selectionEnd ?? content.length;

    setUploadingImage(true);
    try {
      const url = await uploadImage(file, "blog");
      const snippet = `\n![](${url})\n`;
      setContent((prev) => prev.slice(0, start) + snippet + prev.slice(end));
      requestAnimationFrame(() => {
        if (!textarea) return;
        textarea.focus();
        const pos = start + snippet.length;
        textarea.setSelectionRange(pos, pos);
      });
    } catch (err) {
      console.error(err);
      alert("画像のアップロードに失敗しました");
    } finally {
      setUploadingImage(false);
    }
  }

  // ── posts / saving ──────────────────────────────────────────────

  async function refreshPosts() {
    const blogs = await getBlogs({ includeDrafts: true });
    setPosts(blogs.sort((a, b) => (b.date || 0) - (a.date || 0)));
  }

  useEffect(() => {
    refreshPosts();
  }, []);

  const drafts = posts.filter((p) => !isPublished(p));
  const publishedPosts = posts.filter(isPublished);

  const hasUnsavedText = () =>
    title.trim() !== "" || content.trim() !== "" || thumbnail !== "";

  function resetEditor() {
    setTitle("");
    setThumbnail("");
    setContent("");
    setBlogId(null);
    setPublished(false);
    setDate(null);
  }

  function openPost(id: string) {
    const post = posts.find((p) => p.id === id);
    if (!post || post.id === blogId) return;
    if (
      hasUnsavedText() &&
      !window.confirm("今の内容は保存されていない場合消えます。開きますか？")
    )
      return;
    setTitle(post.title);
    setThumbnail(post.thumbnail ?? "");
    setContent(post.content);
    setBlogId(post.id);
    setPublished(isPublished(post));
    setDate(post.date || null);
    setMessage(null);
  }

  function startNew() {
    if (
      hasUnsavedText() &&
      !window.confirm(
        "今の内容は保存されていない場合消えます。新しく書きますか？",
      )
    )
      return;
    resetEditor();
    setMessage(null);
  }

  async function handleDelete() {
    const post = posts.find((p) => p.id === blogId);
    if (!post) return;
    const name = post.title || "（無題）";
    const warning = isPublished(post)
      ? `「${name}」はサイトに公開中です。削除するとサイトからも消えます。\n本当に削除しますか？（元に戻せません）`
      : `下書き「${name}」を削除しますか？（元に戻せません）`;
    if (!window.confirm(warning)) return;

    setSaving("delete");
    setMessage(null);
    try {
      await deleteBlog(post);
      resetEditor();
      setMessage(`「${name}」を削除しました`);
      await refreshPosts();
    } catch (err) {
      console.error(err);
      alert("削除に失敗しました");
    } finally {
      setSaving(null);
    }
  }

  async function handleSave(publish: boolean) {
    if (publish && (!title.trim() || !content.trim())) return;
    if (!publish && !hasUnsavedText()) return;

    setSaving(publish ? "publish" : "draft");
    setMessage(null);
    try {
      // A post's date is when it was first published. Drafts just
      // record when they were last saved.
      const newDate = publish && published && date ? date : Date.now();
      const id = await saveBlog(
        { title, thumbnail, content, date: newDate, published: publish },
        blogId ?? undefined,
      );
      setBlogId(id);
      setDate(newDate);
      setPublished(publish);
      setMessage(
        publish
          ? published
            ? "更新しました"
            : "公開しました"
          : published
            ? "非公開にしました（下書きに戻しました）"
            : "下書きを保存しました",
      );
      await refreshPosts();
    } catch (err) {
      console.error(err);
      alert("保存に失敗しました");
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className={styles.parent}>
      <div className={styles.toolbar}>
        <select
          className={styles.draftSelect}
          value=""
          onChange={(e) => openPost(e.target.value)}
          disabled={posts.length === 0}
        >
          <option value="">
            {posts.length === 0 ? "記事なし" : `記事を開く (${posts.length})`}
          </option>
          {drafts.length > 0 && (
            <optgroup label="下書き">
              {drafts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id === blogId ? "▶ " : ""}
                  {p.title || "（無題）"}
                  {p.date
                    ? ` — ${new Date(p.date).toLocaleDateString("ja-JP")}`
                    : ""}
                </option>
              ))}
            </optgroup>
          )}
          {publishedPosts.length > 0 && (
            <optgroup label="公開中">
              {publishedPosts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id === blogId ? "▶ " : ""}
                  {p.title || "（無題）"}
                  {p.date
                    ? ` — ${new Date(p.date).toLocaleDateString("ja-JP")}`
                    : ""}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <button className={styles.uploadButton} onClick={startNew}>
          新規作成
        </button>
        <input
          className={styles.titleInput}
          placeholder="タイトル"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        {thumbnail && (
          <div className={styles.thumbnailChip}>
            <img src={thumbnail} alt="" className={styles.thumbnailChipImage} />
            <button
              className={styles.thumbnailRemove}
              onClick={() => setThumbnail("")}
              title="サムネイルを外す"
            >
              ×
            </button>
          </div>
        )}
        <button
          className={styles.uploadButton}
          onClick={() => thumbnailInputRef.current?.click()}
          disabled={uploadingThumbnail}
        >
          {uploadingThumbnail
            ? "アップロード中..."
            : thumbnail
              ? "サムネイルを変更"
              : "サムネイルを選択"}
        </button>
        <input
          ref={thumbnailInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleThumbnailSelect}
        />
        <span
          className={`${styles.status} ${published ? styles.statusPublished : ""}`}
        >
          {published ? "公開中" : blogId ? "下書き" : "未保存"}
        </span>
        <button
          className={styles.uploadButton}
          onClick={() => handleSave(false)}
          disabled={saving !== null || !hasUnsavedText()}
          title={
            published
              ? "サイトから取り下げて下書きに戻します"
              : "サイトには表示されません"
          }
        >
          {saving === "draft"
            ? "保存中..."
            : published
              ? "非公開にする"
              : "下書き保存"}
        </button>
        <button
          className={styles.saveButton}
          onClick={() => handleSave(true)}
          disabled={saving !== null || !title.trim() || !content.trim()}
          title="サイトに公開します"
        >
          {saving === "publish"
            ? "公開中..."
            : published
              ? "更新する"
              : "公開する"}
        </button>
        {blogId && (
          <button
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={saving !== null}
            title="この記事を削除します"
          >
            {saving === "delete" ? "削除中..." : "削除"}
          </button>
        )}
        {message && <span className={styles.savedMsg}>{message}</span>}
      </div>

      <div className={styles.splitPane}>
        <div className={styles.editorPane}>
          <div className={styles.formatBar}>
            <button
              className={styles.formatButton}
              onClick={() => prefixLines("h2")}
              title="大きい見出し"
            >
              見出し
            </button>
            <button
              className={styles.formatButton}
              onClick={() => prefixLines("h3")}
              title="小さい見出し"
            >
              小見出し
            </button>
            <span className={styles.formatDivider} />
            <button
              className={`${styles.formatButton} ${styles.bold}`}
              onClick={() => wrapSelection("**", "太字")}
              title="太字 (Ctrl+B)"
            >
              太字
            </button>
            <button
              className={styles.formatButton}
              onClick={insertLink}
              title="リンク"
            >
              リンク
            </button>
            <span className={styles.formatDivider} />
            <button
              className={styles.formatButton}
              onClick={() => prefixLines("ul")}
              title="箇条書き"
            >
              ・箇条書き
            </button>
            <button
              className={styles.formatButton}
              onClick={() => prefixLines("ol")}
              title="番号付きリスト"
            >
              1. 番号リスト
            </button>
            <button
              className={styles.formatButton}
              onClick={() => prefixLines("quote")}
              title="引用"
            >
              引用
            </button>
            <button
              className={styles.formatButton}
              onClick={insertDivider}
              title="区切り線"
            >
              区切り線
            </button>
            <span className={styles.formatDivider} />
            <button
              className={styles.formatButton}
              onClick={() => imageInputRef.current?.click()}
              disabled={uploadingImage}
              title="画像を挿入"
            >
              {uploadingImage ? "アップロード中..." : "画像"}
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageSelect}
            />
          </div>
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ここに本文を入力...（上のボタンで見出しや太字などを付けられます）"
            spellCheck={false}
          />
        </div>

        <div className={styles.previewPane}>
          <div className={styles.paneLabel}>プレビュー</div>
          <div className={styles.preview}>
            {thumbnail && (
              <div className={styles.previewThumbnail}>
                <Image src={thumbnail} alt={title} borderRadius="4px" />
              </div>
            )}
            {title && <h1 className={styles.previewTitle}>{title}</h1>}
            {(thumbnail || title) && <div className={styles.previewDivider} />}
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className={styles.mdH1}>{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className={styles.mdH2}>{children}</h2>
                ),
                h3: ({ children }) => (
                  <h3 className={styles.mdH3}>{children}</h3>
                ),
                p: ({ children }) => <p className={styles.mdP}>{children}</p>,
                ul: ({ children }) => (
                  <ul className={styles.mdUl}>{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className={styles.mdOl}>{children}</ol>
                ),
                li: ({ children }) => (
                  <li className={styles.mdLi}>{children}</li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className={styles.mdBlockquote}>
                    {children}
                  </blockquote>
                ),
                code: ({ children, className }) => {
                  const isBlock = className?.startsWith("language-");
                  return isBlock ? (
                    <pre className={styles.mdPre}>
                      <code>{children}</code>
                    </pre>
                  ) : (
                    <code className={styles.mdCode}>{children}</code>
                  );
                },
                a: ({ children, href }) => (
                  <a className={styles.mdA} href={href}>
                    {children}
                  </a>
                ),
                img: ({ src, alt }) => (
                  <img className={styles.mdImg} src={src} alt={alt} />
                ),
                hr: () => <hr className={styles.mdHr} />,
                strong: ({ children }) => (
                  <strong className={styles.mdStrong}>{children}</strong>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
