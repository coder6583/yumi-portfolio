import Head from "next/head";
import { useEffect, useState } from "react";
import styles from "./BlogPostPage.module.css";
import { BlogData, getBlog, isPublished } from "@/functions/firestore/getBlogs";
import { Image } from "@chakra-ui/react";
import moment from "moment";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function BlogPostPage({
  blogId,
}: {
  blogId: string;
}): JSX.Element {
  const [blog, setBlog] = useState<BlogData | undefined>(undefined);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getBlog(blogId).then((data) => {
      if (data && isPublished(data)) {
        setBlog(data);
      } else {
        setNotFound(true);
      }
    });
  }, [blogId]);

  if (notFound) {
    return <div className={styles.parent}>ブログが見つかりませんでした。</div>;
  }

  if (!blog) {
    return <div className={styles.parent}>読み込み中...</div>;
  }

  return (
    <div className={styles.parent}>
      <Head>
        <title>{`${blog.title} | Yumi Narita`}</title>
      </Head>
      {blog.thumbnail && (
        <div className={styles.thumbnail}>
          <Image src={blog.thumbnail} alt={blog.title} borderRadius="4px" />
        </div>
      )}
      <div className={styles.meta}>
        {blog.date ? (
          <div className={styles.date}>
            {moment(blog.date).format("YYYY.MM.DD")}
          </div>
        ) : null}
        <h1 className={styles.title}>{blog.title}</h1>
      </div>
      <div className={styles.divider} />
      <div className={styles.content}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => <h1 className={styles.mdH1}>{children}</h1>,
            h2: ({ children }) => <h2 className={styles.mdH2}>{children}</h2>,
            h3: ({ children }) => <h3 className={styles.mdH3}>{children}</h3>,
            p: ({ children }) => <p className={styles.mdP}>{children}</p>,
            ul: ({ children }) => <ul className={styles.mdUl}>{children}</ul>,
            ol: ({ children }) => <ol className={styles.mdOl}>{children}</ol>,
            li: ({ children }) => <li className={styles.mdLi}>{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className={styles.mdBlockquote}>
                {children}
              </blockquote>
            ),
            code: ({ children, className }) => {
              const isBlock = className?.startsWith("language-");
              return isBlock ? (
                <pre className={styles.mdPre}>
                  <code>{children}</code>
                </pre>
              ) : (
                <code className={styles.mdCode}>{children}</code>
              );
            },
            a: ({ children, href }) => (
              <a className={styles.mdA} href={href}>
                {children}
              </a>
            ),
            img: ({ src, alt }) => (
              <img className={styles.mdImg} src={src} alt={alt} />
            ),
            hr: () => <hr className={styles.mdHr} />,
            strong: ({ children }) => (
              <strong className={styles.mdStrong}>{children}</strong>
            ),
          }}
        >
          {blog.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
