import Link from "next/link";
import styles from "./AdminHeader.module.css";
import AdminHeaderButton from "./AdminHeaderButton";

export default function AdminHeader({
  selectedMenu,
}: {
  selectedMenu: string;
}): JSX.Element {
  return (
    <>
      <div className={styles.parent}>
        <Link href="/admin" className={styles.logo}>
          Yumi Narita
        </Link>
        <div className={styles.subLogo}>管理者ページ</div>
        {selectedMenu != "login" && (
          <>
            <AdminHeaderButton
              id="gallery"
              name="ギャラリー"
              selectedMenu={selectedMenu}
            />
            <AdminHeaderButton
              id="sax"
              name="サックス"
              selectedMenu={selectedMenu}
            />
            <AdminHeaderButton
              id="blog"
              name="ブログ"
              selectedMenu={selectedMenu}
            />
            <AdminHeaderButton
              id="news"
              name="ニュース"
              selectedMenu={selectedMenu}
            />
            <AdminHeaderButton
              id="about"
              name="自己紹介"
              selectedMenu={selectedMenu}
            />
            <AdminHeaderButton
              id="site"
              name="サイト設定"
              selectedMenu={selectedMenu}
            />
          </>
        )}
      </div>
    </>
  );
}
