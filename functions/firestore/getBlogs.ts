import { converter, db } from "./firestore";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";

export interface BlogData {
  id: string;
  title: string;
  date: number;
  content: string;
  thumbnail: string;
  // false = draft (not shown on the site). Posts saved before drafts
  // existed have no value and count as published.
  published?: boolean;
}

export const isPublished = (blog: BlogData) => blog.published !== false;

export async function getBlog(id: string) {
  const blog = doc(db, "blogs", id).withConverter(converter<BlogData>());
  const blogDoc = await getDoc(blog);
  return blogDoc.data();
}

export async function getBlogs({ includeDrafts = false } = {}) {
  const blogs = await getDocs(
    collection(db, "blogs").withConverter(converter<BlogData>())
  ).then((docs) => docs.docs.map((doc) => doc.data()));
  return includeDrafts ? blogs : blogs.filter(isPublished);
}
