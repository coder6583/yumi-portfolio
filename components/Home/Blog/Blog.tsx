import Link from "next/link";
import { useEffect, useState } from "react";
import SectionHeader from "../../Common/SectionHeader";
import styles from "./Blog.module.css";
import BlogCard from "@/components/Blog/BlogCard";
import { ChevronRightIcon } from "@chakra-ui/icons";
import {
  BlogListItem,
  getBlogListItems,
} from "@/functions/blog/getBlogListItems";

const LATEST_COUNT = 3;

export default function Blog(): JSX.Element | null {
  const [items, setItems] = useState<BlogListItem[] | undefined>(undefined);

  useEffect(() => {
    getBlogListItems().then((all) => setItems(all.slice(0, LATEST_COUNT)));
  }, []);

  // Hide the whole section when there are no posts yet
  if (items?.length === 0) return null;

  return (
    <div className={styles.parent}>
      <SectionHeader header="BLOG" subheader="ブログ" />
      <div className={styles.list}>
        {(items ?? []).map((item) => (
          <BlogCard key={item.key} item={item} />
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
