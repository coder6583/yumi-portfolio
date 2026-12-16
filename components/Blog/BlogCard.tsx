import Link from "next/link";
import { ChevronRightIcon, ExternalLinkIcon } from "@chakra-ui/icons";
import moment from "moment";
import styles from "./BlogCard.module.css";
import type { BlogListItem } from "@/functions/blog/getBlogListItems";

export default function BlogCard({
  item,
}: {
  item: BlogListItem;
}): JSX.Element {
  const isNote = item.source === "note";

  const body = (
    <>
      {item.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.thumbnail} alt="" className={styles.thumbnail} />
      ) : (
        <div className={`${styles.thumbnail} ${styles.placeholder}`} />
      )}
      <div className={styles.body}>
        <div className={styles.meta}>
          {item.date ? (
            <span className={styles.date}>
              {moment(item.date).format("YYYY.MM.DD")}
            </span>
          ) : null}
          {isNote && <span className={styles.noteBadge}>note</span>}
        </div>
        <div className={styles.title}>{item.title}</div>
        <div className={styles.description}>{item.excerpt}</div>
        <div className={styles.readMore}>
          {isNote ? (
            <>
              noteで読む
              <ExternalLinkIcon marginLeft={1} fontSize={13} />
            </>
          ) : (
            <>
              ブログを読む
              <ChevronRightIcon fontSize={20} />
            </>
          )}
        </div>
      </div>
    </>
  );

  // note articles open in a new tab; posts from this site open here
  return isNote ? (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.parent}
    >
      {body}
    </a>
  ) : (
    <Link href={item.href} className={styles.parent}>
      {body}
    </Link>
  );
}
