import { doc, setDoc } from "firebase/firestore";
import { db } from "./firestore";
import { Photo, PhotoSection } from "@/types/types";

export async function uploadGalleryPhoto(
  photo: Photo,
  section: PhotoSection = "gallery"
) {
  await setDoc(doc(db, section, "photos", "photos", photo.id), {
    id: photo.id,
    title: photo.title,
    url: photo.url,
    thumbnail: photo.thumbnail,
  });
}
