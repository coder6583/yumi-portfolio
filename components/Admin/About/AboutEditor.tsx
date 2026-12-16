import { useEffect, useRef, useState } from "react";
import styles from "./AboutEditor.module.css";
import {
  AboutData,
  DEFAULT_ABOUT,
  getAbout,
  saveAbout,
} from "@/functions/firestore/about";
import { uploadImage } from "@/functions/uploadImage";

export default function AboutEditor(): JSX.Element {
  const [saved, setSaved] = useState<AboutData | null>(null);
  const [draft, setDraft] = useState<AboutData | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getAbout().then((data) => {
      setSaved(data);
      setDraft(data);
    });
  }, []);

  const hasChanges =
    !!saved &&
    !!draft &&
    (saved.photo !== draft.photo ||
      saved.name !== draft.name ||
      saved.bio !== draft.bio);

  // Warn before leaving the page with unsaved changes
  useEffect(() => {
    if (!hasChanges) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  if (!draft) {
    return <div className={styles.parent}>読み込み中...</div>;
  }

  const update = (changes: Partial<AboutData>) => {
    setDraft((prev) => (prev ? { ...prev, ...changes } : prev));
    setMessage(null);
  };

  async function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      update({ photo: await uploadImage(file, "site") });
    } catch (err) {
      console.error(err);
      alert("写真のアップロードに失敗しました");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!draft) return;
    setSaving(true);
    try {
      await saveAbout(draft);
      setSaved(draft);
      setMessage("保存しました。ホームページに反映されています。");
    } catch (err) {
      console.error(err);
      alert("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.parent}>
      <h1 className={styles.heading}>自己紹介</h1>
      <p className={styles.lead}>
        ホームページ下部の「ABOUT」に表示される内容です。
      </p>

      <div className={styles.card}>
        <div className={styles.photoColumn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={draft.photo} alt="" className={styles.photo} />
          <button
            className={styles.secondaryButton}
            onClick={() => photoInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "アップロード中..." : "写真を変更"}
          </button>
          {draft.photo !== DEFAULT_ABOUT.photo && (
            <button
              className={styles.textButton}
              onClick={() => update({ photo: DEFAULT_ABOUT.photo })}
            >
              最初の写真に戻す
            </button>
          )}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handlePhotoSelect}
          />
          <p className={styles.hint}>
            どんな写真でも、中央が丸く切り取られて表示されます。
          </p>
        </div>

        <div className={styles.textColumn}>
          <label className={styles.label}>
            名前
            <input
              className={styles.input}
              value={draft.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>

          <label className={styles.label}>
            プロフィール文
            <textarea
              className={styles.textarea}
              value={draft.bio}
              onChange={(e) => update({ bio: e.target.value })}
              rows={12}
            />
          </label>
          <p className={styles.hint}>
            改行はそのまま表示されます。段落を分けるときは、空の行を1行入れてください。
          </p>
        </div>
      </div>

      <div className={styles.footer}>
        {hasChanges && (
          <span className={styles.unsaved}>保存されていない変更があります</span>
        )}
        {message && !hasChanges && (
          <span className={styles.message}>{message}</span>
        )}
        {hasChanges && (
          <button
            className={styles.secondaryButton}
            onClick={() => saved && setDraft(saved)}
            disabled={saving}
          >
            変更を取り消す
          </button>
        )}
        <button
          className={styles.primaryButton}
          onClick={handleSave}
          disabled={!hasChanges || saving || uploading}
        >
          {saving ? "保存中..." : "保存"}
        </button>
      </div>
    </div>
  );
}
