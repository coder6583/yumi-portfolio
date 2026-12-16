import Head from "next/head";
import { Inter } from "next/font/google";
import AdminHeader from "@/components/Header/AdminHeader";
import BlogAdminEditor from "@/components/Admin/Blog/BlogAdminEditor";
import { ChakraProvider } from "@chakra-ui/react";

const inter = Inter({ subsets: ["latin"] });

export default function BlogAdmin() {
  return (
    <>
      <Head>
        <title>Yumi Narita Portfolio</title>
        <meta name="description" content="成田由美ポートフォリオサイト" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <header>
        <AdminHeader selectedMenu="blog" />
      </header>
      <main className={`${inter.className}`}>
        <ChakraProvider>
          <BlogAdminEditor />
        </ChakraProvider>
      </main>
    </>
  );
}
