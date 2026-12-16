import Link from "next/link";
import styles from "./AdminHome.module.css";

const SECTIONS = [
  {
    href: "/admin/gallery",
    title: "ギャラリー",
    description: "植物画の写真を追加・編集・削除します。",
  },
  {
    href: "/admin/sax",
    title: "サックス",
    description: "サックスの写真を追加・編集・削除します。",
  },
  {
    href: "/admin/blog",
    title: "ブログ",
    description: "ブログ記事を書いて、下書き保存・公開します。",
  },
  {
    href: "/admin/about",
    title: "自己紹介",
    description:
      "ホームページの自己紹介（写真・名前・プロフィール文）を編集します。",
  },
  {
    href: "/admin/site",
    title: "サイト設定",
    description: "トップページの画像とブラウザのタブのアイコンを変更します。",
  },
];

export default function AdminHome(): JSX.Element {
  return (
    <div className={styles.parent}>
      <h1 className={styles.heading}>管理者ページ</h1>
      <p className={styles.lead}>編集したい項目を選んでください。</p>

      <div className={styles.grid}>
        {SECTIONS.map((section) => (
          <Link key={section.href} href={section.href} className={styles.card}>
            <div className={styles.cardTitle}>{section.title}</div>
            <div className={styles.cardDescription}>{section.description}</div>
          </Link>
        ))}
      </div>

      <Link href="/" className={styles.siteLink} target="_blank">
        サイトを見る ↗
      </Link>
    </div>
  );
}
