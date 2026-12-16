import { useEffect, useState } from "react";
import { getGallery } from "@/functions/firestore/getGallery";
import { Photo, PhotoSection } from "@/types/types";
import SectionHeader from "@/components/Common/SectionHeader";
import GalleryPhoto from "./GalleryPhoto";
import styles from "./GalleryPage.module.css";

export default function GalleryPage({
  section = "gallery",
  header = "GALLERY",
  subheader = "ギャラリー",
}: {
  section?: PhotoSection;
  header?: string;
  subheader?: string;
}): JSX.Element {
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    getGallery(section).then(setPhotos);
  }, [section]);

  return (
    <div className={styles.parent}>
      <SectionHeader header={header} subheader={subheader} />
      <div className={styles.grid}>
        {photos.map((photo) => (
          <GalleryPhoto key={photo.id} url={photo.url} alt={photo.title} />
        ))}
      </div>
    </div>
  );
}
