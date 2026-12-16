import { useEffect, useState } from "react";
import styles from "./BlogIndexPage.module.css";
import SectionHeader from "@/components/Common/SectionHeader";
import BlogCard from "./BlogCard";
import {
  BlogListItem,
  getBlogListItems,
} from "@/functions/blog/getBlogListItems";
import { NOTE_PROFILE_URL } from "@/functions/note/noteFeed";

export default function BlogIndexPage(): JSX.Element {
  const [items, setItems] = useState<BlogListItem[] | undefined>(undefined);

  useEffect(() => {
    getBlogListItems().then(setItems);
  }, []);

  return (
    <div className={styles.parent}>
      <SectionHeader header="BLOG" subheader="ブログ" />
      <div className={styles.list}>
        {items === undefined && (
          <div className={styles.empty}>読み込み中...</div>
        )}
        {items?.length === 0 && (
          <div className={styles.empty}>まだ記事がありません。</div>
        )}
        {(items ?? []).map((item) => (
          <BlogCard key={item.key} item={item} />
        ))}
      </div>
      <a
        href={NOTE_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.noteLink}
      >
        noteで全ての記事を見る ↗
      </a>
    </div>
  );
}
