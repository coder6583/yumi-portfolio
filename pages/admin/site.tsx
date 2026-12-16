import Head from "next/head";
import { Inter } from "next/font/google";
import Footer from "@/components/Footer/Footer";
import AdminHeader from "@/components/Header/AdminHeader";
import SiteSettingsEditor from "@/components/Admin/Site/SiteSettingsEditor";

const inter = Inter({ subsets: ["latin"] });

export default function SiteAdmin() {
  return (
    <>
      <Head>
        <title>サイト設定 | Yumi Narita</title>
        <meta name="description" content="成田由美ポートフォリオサイト" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header>
        <AdminHeader selectedMenu="site" />
      </header>
      <main className={`${inter.className}`}>
        <SiteSettingsEditor />
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
}
