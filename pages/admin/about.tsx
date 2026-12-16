import Head from "next/head";
import { Inter } from "next/font/google";
import Footer from "@/components/Footer/Footer";
import AdminHeader from "@/components/Header/AdminHeader";
import AboutEditor from "@/components/Admin/About/AboutEditor";

const inter = Inter({ subsets: ["latin"] });

export default function AboutAdmin() {
  return (
    <>
      <Head>
        <title>自己紹介管理 | Yumi Narita</title>
        <meta name="description" content="成田由美ポートフォリオサイト" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header>
        <AdminHeader selectedMenu="about" />
      </header>
      <main className={`${inter.className}`}>
        <AboutEditor />
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
}
