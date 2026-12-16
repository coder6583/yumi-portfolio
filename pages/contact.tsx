import ContactPage from "@/components/Contact/ContactPage";
import Footer from "@/components/Footer/Footer";
import Header from "@/components/Header/Header";
import { Inter } from "next/font/google";
import Head from "next/head";

const inter = Inter({ subsets: ["latin"] });

export default function Contact() {
  return (
    <>
      <Head>
        <title>お問い合わせ | Yumi Narita</title>
        <meta name="description" content="成田由美ポートフォリオサイト" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header>
        <Header />
      </header>
      <main className={`${inter.className}`}>
        <ContactPage />
      </main>
      <footer>
        <Footer />
      </footer>
    </>
  );
}
