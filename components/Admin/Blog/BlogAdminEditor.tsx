import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./BlogAdminEditor.module.css";
import { saveBlog } from "@/functions/firestore/saveBlog";
import { Image } from "@chakra-ui/react";

export default function BlogAdminEditor(): JSX.Element {
  const [title, setTitle] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  async function handleSave() {
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    setSavedId(null);
    try {
      const id = await saveBlog({
        title,
        thumbnail,
        content,
        date: Date.now(),
      });
      setSavedId(id);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.parent}>
      <div className={styles.toolbar}>
        <input
          className={styles.titleInput}
          placeholder="タイトル"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className={styles.thumbnailInput}
          placeholder="サムネイルURL"
          value={thumbnail}
          onChange={(e) => setThumbnail(e.target.value)}
        />
        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={saving || !title.trim() || !content.trim()}
        >
          {saving ? "保存中..." : "保存"}
        </button>
        {savedId && (
          <span className={styles.savedMsg}>保存しました (ID: {savedId})</span>
        )}
      </div>

      <div className={styles.splitPane}>
        <div className={styles.editorPane}>
          <div className={styles.paneLabel}>Markdown</div>
          <textarea
            className={styles.textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="ここにMarkdownを入力..."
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
                h1: ({ children }) => <h1 className={styles.mdH1}>{children}</h1>,
                h2: ({ children }) => <h2 className={styles.mdH2}>{children}</h2>,
                h3: ({ children }) => <h3 className={styles.mdH3}>{children}</h3>,
                p: ({ children }) => <p className={styles.mdP}>{children}</p>,
                ul: ({ children }) => <ul className={styles.mdUl}>{children}</ul>,
                ol: ({ children }) => <ol className={styles.mdOl}>{children}</ol>,
                li: ({ children }) => <li className={styles.mdLi}>{children}</li>,
                blockquote: ({ children }) => <blockquote className={styles.mdBlockquote}>{children}</blockquote>,
                code: ({ children, className }) => {
                  const isBlock = className?.startsWith("language-");
                  return isBlock
                    ? <pre className={styles.mdPre}><code>{children}</code></pre>
                    : <code className={styles.mdCode}>{children}</code>;
                },
                a: ({ children, href }) => <a className={styles.mdA} href={href}>{children}</a>,
                img: ({ src, alt }) => <img className={styles.mdImg} src={src} alt={alt} />,
                hr: () => <hr className={styles.mdHr} />,
                strong: ({ children }) => <strong className={styles.mdStrong}>{children}</strong>,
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
