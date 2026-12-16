import { Photo, PhotoSection } from "@/types/types";
import { converter, db } from "./firestore";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";

export async function getGalleryPhoto(
  id: string,
  section: PhotoSection = "gallery"
) {
  const photo = doc(db, section, "photos", "photos", id).withConverter(
    converter<Photo>()
  );
  const photoDoc = await getDoc(photo);
  return photoDoc.data();
}

export async function getGallery(section: PhotoSection = "gallery") {
  return await getDocs(
    collection(db, section, "photos", "photos").withConverter(
      converter<Photo>()
    )
  ).then((docs) =>
    docs.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
  );
}
