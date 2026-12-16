import { deleteDoc, doc } from "firebase/firestore";
import { db } from "./firestore";
import { BlogData } from "./getBlogs";

// Images uploaded from the blog editor live under "blog/" in Vercel Blob.
// Only those are removed — never gallery images a post might link to.
const BLOG_IMAGE =
  /https:\/\/[^\s)"']+\.blob\.vercel-storage\.com\/blog\/[^\s)"']+/g;

export function blogImageUrls(blog: Pick<BlogData, "thumbnail" | "content">) {
  const urls = `${blog.thumbnail ?? ""}\n${blog.content ?? ""}`.match(
    BLOG_IMAGE,
  );
  return Array.from(new Set(urls ?? []));
}

// Deletes the post, then (best effort) its uploaded images.
export async function deleteBlog(blog: BlogData) {
  await deleteDoc(doc(db, "blogs", blog.id));

  await Promise.all(
    blogImageUrls(blog).map((url) =>
      fetch("/api/delete_image", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      }).catch((e) => console.error("failed to delete image", url, e)),
    ),
  );
}
