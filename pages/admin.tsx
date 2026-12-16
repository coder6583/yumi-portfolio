import Head from "next/head";
import { Inter } from "next/font/google";
import Footer from "@/components/Footer/Footer";
import AdminHeader from "@/components/Header/AdminHeader";
import AdminHome from "@/components/Admin/Home/AdminHome";

const inter = Inter({ subsets: ["latin"] });

export default function Admin() {
  return (
    <>
      <Head>
        <title>管理者ページ | Yumi Narita</title>
        <meta name="description" content="成田由美ポートフォリオサイト" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header>
        <AdminHeader selectedMenu="home" />
      </header>
      <main className={`${inter.className}`}>
        <AdminHome />
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
}
