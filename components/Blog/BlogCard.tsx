import Link from "next/link";
import { ChevronRightIcon } from "@chakra-ui/icons";
import moment from "moment";
import styles from "./BlogCard.module.css";
import { markdownToPlainText } from "@/functions/markdownToPlainText";

export default function BlogCard({
  title,
  description,
  date,
  link,
  thumbnail,
}: {
  title: string;
  description: string;
  date?: number;
  link: string;
  thumbnail?: string;
}): JSX.Element {
  return (
    <Link href={link} className={styles.parent}>
      {thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumbnail} alt="" className={styles.thumbnail} />
      ) : (
        <div className={`${styles.thumbnail} ${styles.placeholder}`} />
      )}
      <div className={styles.body}>
        {date ? (
          <div className={styles.date}>{moment(date).format("YYYY.MM.DD")}</div>
        ) : null}
        <div className={styles.title}>{title}</div>
        <div className={styles.description}>
          {markdownToPlainText(description)}
        </div>
        <div className={styles.readMore}>
          ブログを読む
          <ChevronRightIcon fontSize={20} />
        </div>
      </div>
    </Link>
  );
}
