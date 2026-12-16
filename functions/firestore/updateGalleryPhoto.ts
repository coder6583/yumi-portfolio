import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firestore";
import { PhotoSection } from "@/types/types";

export default async function updateGalleryPhoto(
  photoId: string,
  updates: { [x: string]: string | boolean },
  section: PhotoSection = "gallery"
) {
  await updateDoc(doc(db, section, "photos", "photos", photoId), updates);
}
