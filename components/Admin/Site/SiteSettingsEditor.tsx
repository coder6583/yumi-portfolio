import { useEffect, useRef, useState } from "react";
import styles from "./SiteSettingsEditor.module.css";
import {
  DEFAULT_FAVICON,
  DEFAULT_HERO_IMAGE,
  SiteSettings,
  getSiteSettings,
  updateSiteSettings,
} from "@/functions/firestore/siteSettings";
import { uploadImage } from "@/functions/uploadImage";

type Field = keyof SiteSettings;

export default function SiteSettingsEditor(): JSX.Element {
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  if (!settings) {
    return <div className={styles.parent}>読み込み中...</div>;
  }

  const save = async (field: Field, url: string) => {
    await updateSiteSettings({ [field]: url });
    setSettings((prev) => ({ ...prev, [field]: url }));
  };

  return (
    <div className={styles.parent}>
      <h1 className={styles.heading}>サイト設定</h1>

      <ImageSetting
        title="トップページの画像"
        description="ホームページの一番上に表示される丸い画像です。どんな写真でも、中央が丸く切り取られて表示されます。"
        current={settings.heroImage || DEFAULT_HERO_IMAGE}
        isDefault={!settings.heroImage}
        previewShape="hero"
        onChange={(url) => save("heroImage", url)}
      />

      <ImageSetting
        title="タブのアイコン"
        description="ブラウザのタブに表示される小さなアイコンです。正方形の、シンプルな画像がおすすめです。"
        current={settings.favicon || DEFAULT_FAVICON}
        isDefault={!settings.favicon}
        previewShape="favicon"
        onChange={(url) => save("favicon", url)}
        note="変更がタブに反映されるまで、数分かかることがあります。"
      />
    </div>
  );
}

function ImageSetting({
  title,
  description,
  current,
  isDefault,
  previewShape,
  onChange,
  note,
}: {
  title: string;
  description: string;
  current: string;
  isDefault: boolean;
  previewShape: "hero" | "favicon";
  onChange: (url: string) => Promise<void>;
  note?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const run = async (getUrl: () => Promise<string>, done: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await onChange(await getUrl());
      setMessage(done);
    } catch (err) {
      console.error(err);
      alert("保存に失敗しました");
    } finally {
      setBusy(false);
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    run(() => uploadImage(file, "site"), "変更しました");
  };

  const resetToDefault = () => {
    if (!window.confirm("最初の画像に戻しますか？")) return;
    run(async () => "", "最初の画像に戻しました");
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionText}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <p className={styles.description}>{description}</p>
        {note && <p className={styles.note}>{note}</p>}

        <div className={styles.buttons}>
          <button
            className={styles.primaryButton}
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? "保存中..." : "画像を選んで変更"}
          </button>
          {!isDefault && (
            <button
              className={styles.secondaryButton}
              onClick={resetToDefault}
              disabled={busy}
            >
              最初の画像に戻す
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFile}
          />
        </div>
        {message && <div className={styles.message}>{message}</div>}
      </div>

      <div className={styles.preview}>
        {previewShape === "hero" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt="" className={styles.heroPreview} />
        ) : (
          <div className={styles.fakeTab}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current} alt="" className={styles.faviconPreview} />
            <span>Yumi Narita Portfolio</span>
          </div>
        )}
        <div className={styles.previewLabel}>
          {isDefault ? "現在：最初の画像" : "現在の画像"}
        </div>
      </div>
    </section>
  );
}
