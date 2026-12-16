import { db } from "./firestore";
import { collection, doc, setDoc } from "firebase/firestore";
import { BlogData } from "./getBlogs";

export async function saveBlog(blog: Omit<BlogData, "id">): Promise<string> {
  const ref = doc(collection(db, "blogs"));
  await setDoc(ref, { ...blog, id: ref.id });
  return ref.id;
}
