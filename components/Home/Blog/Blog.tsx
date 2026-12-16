import Link from "next/link";
import { useEffect, useState } from "react";
import SectionHeader from "../../Common/SectionHeader";
import styles from "./Blog.module.css";
import BlogCard from "@/components/Blog/BlogCard";
import { ChevronRightIcon } from "@chakra-ui/icons";
import { BlogData, getBlogs } from "@/functions/firestore/getBlogs";

const LATEST_COUNT = 3;

export default function Blog(): JSX.Element | null {
  const [blogs, setBlogs] = useState<BlogData[] | undefined>(undefined);

  useEffect(() => {
    getBlogs().then((data) => {
      setBlogs(
        [...data]
          .sort((a, b) => (b.date || 0) - (a.date || 0))
          .slice(0, LATEST_COUNT)
      );
    });
  }, []);

  // Hide the whole section when there are no posts yet
  if (blogs?.length === 0) return null;

  return (
    <div className={styles.parent}>
      <SectionHeader header="BLOG" subheader="ブログ" />
      <div className={styles.list}>
        {(blogs ?? []).map((blog) => (
          <BlogCard
            key={blog.id}
            title={blog.title}
            date={blog.date}
            description={blog.content}
            link={`/blog/${blog.id}`}
            thumbnail={blog.thumbnail}
          />
        ))}
      </div>
      <Link href="/blog" className={styles.link}>
        <div className={styles.words}>ブログ一覧を見る</div>
        <div className={styles.icon}>
          <ChevronRightIcon fontSize={24} marginBottom={1} />
        </div>
      </Link>
    </div>
  );
}
