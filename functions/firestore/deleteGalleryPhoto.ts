import { deleteDoc, doc } from "firebase/firestore";
import { db } from "./firestore";
import { PhotoSection } from "@/types/types";

export async function deleteGalleryPhoto(
  photoId: string,
  section: PhotoSection = "gallery"
) {
  try {
    await deleteDoc(doc(db, section, "photos", "photos", photoId));
  } catch (e) {
    console.error(e);
  }
}
