import { useEffect, useState } from "react";
import styles from "./BlogIndexPage.module.css";
import { BlogData, getBlogs } from "@/functions/firestore/getBlogs";
import SectionHeader from "@/components/Common/SectionHeader";
import BlogCard from "./BlogCard";

export default function BlogIndexPage(): JSX.Element {
  const [blogs, setBlogs] = useState<BlogData[] | undefined>(undefined);

  useEffect(() => {
    getBlogs().then((data) => {
      // Newest first; posts without a date go to the end
      setBlogs([...data].sort((a, b) => (b.date || 0) - (a.date || 0)));
    });
  }, []);

  return (
    <div className={styles.parent}>
      <SectionHeader header="BLOG" subheader="ブログ" />
      <div className={styles.list}>
        {blogs?.length === 0 && (
          <div className={styles.empty}>まだ記事がありません。</div>
        )}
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
    </div>
  );
}
