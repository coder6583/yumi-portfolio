import { getBlogs } from "@/functions/firestore/getBlogs";
import { markdownToPlainText } from "@/functions/markdownToPlainText";
import type { NotePost } from "@/functions/note/noteFeed";

// One card in a blog list: either a post written in the admin editor
// (opens on this site) or a note article (opens on note.com).
export interface BlogListItem {
  key: string;
  title: string;
  date: number; // 0 when unknown
  excerpt: string; // plain text
  thumbnail: string;
  href: string;
  source: "site" | "note";
}

// Published posts from both places, newest first. If one source fails,
// the other is still shown.
export async function getBlogListItems(): Promise<BlogListItem[]> {
  const [site, note] = await Promise.allSettled([
    getBlogs(),
    fetch("/api/note").then(
      (res) => res.json() as Promise<{ posts: NotePost[] }>,
    ),
  ]);

  const items: BlogListItem[] = [];

  if (site.status === "fulfilled") {
    for (const blog of site.value) {
      items.push({
        key: `site-${blog.id}`,
        title: blog.title,
        date: blog.date || 0,
        excerpt: markdownToPlainText(blog.content),
        thumbnail: blog.thumbnail ?? "",
        href: `/blog/${blog.id}`,
        source: "site",
      });
    }
  } else {
    console.error("blog: failed to load posts", site.reason);
  }

  if (note.status === "fulfilled") {
    for (const post of note.value.posts ?? []) {
      items.push({
        key: `note-${post.link}`,
        title: post.title,
        date: post.date,
        excerpt: post.excerpt,
        thumbnail: post.thumbnail,
        href: post.link,
        source: "note",
      });
    }
  } else {
    console.error("blog: failed to load note articles", note.reason);
  }

  return items.sort((a, b) => b.date - a.date);
}
