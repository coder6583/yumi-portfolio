import SectionHeader from "../../Common/SectionHeader";
import styles from "./Sax.module.css";
import Link from "next/link";
import { ChevronRightIcon } from "@chakra-ui/icons";
import { useEffect, useState } from "react";
import { getGallery } from "@/functions/firestore/getGallery";
import { Photo } from "@/types/types";
import ArtCarousel from "../Art/ArtCarousel";

export default function Sax(): JSX.Element {
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    getGallery("sax").then((data: Photo[]) => {
      setPhotos(data.filter((val) => val.thumbnail));
    });
  }, []);

  return (
    <div className={styles.parent}>
      <SectionHeader header="SAX" subheader="サックス" />
      <ArtCarousel photos={photos} />
      <Link href="/sax" className={styles.link}>
        <div className={styles.words}>SAXを見る</div>
        <div className={styles.icon}>
          <ChevronRightIcon fontSize={24} marginBottom={1} />
        </div>
      </Link>
    </div>
  );
}
