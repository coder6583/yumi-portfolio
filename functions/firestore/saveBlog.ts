import { db } from "./firestore";
import { collection, doc, setDoc } from "firebase/firestore";
import { BlogData } from "./getBlogs";

// Saves a blog post. Pass an id to overwrite an existing post;
// leave it out to create a new one. Returns the post's id.
export async function saveBlog(
  blog: Omit<BlogData, "id">,
  id?: string
): Promise<string> {
  const ref = id ? doc(db, "blogs", id) : doc(collection(db, "blogs"));
  await setDoc(ref, { ...blog, id: ref.id });
  return ref.id;
}
