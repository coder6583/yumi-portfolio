import { useEffect, useState } from "react";
import styles from "./Hero.module.css";
import HeroButton from "./HeroButton";
import {
  DEFAULT_HERO_IMAGE,
  getSiteSettings,
} from "@/functions/firestore/siteSettings";

export default function Hero(): JSX.Element {
  // null while loading, so the default image doesn't flash before the
  // chosen one appears
  const [heroImage, setHeroImage] = useState<string | null>(null);

  useEffect(() => {
    getSiteSettings()
      .then((settings) =>
        setHeroImage(settings.heroImage || DEFAULT_HERO_IMAGE),
      )
      .catch(() => setHeroImage(DEFAULT_HERO_IMAGE));
  }, []);

  return (
    <div className={styles.parent}>
      <div className={styles.heroImage}>
        {heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="Yumi Narita" src={heroImage} className={styles.image} />
        )}
      </div>
      <div className={styles.englishName}>YUMI NARITA</div>
      <div className={styles.japaneseSubtitle}>
        植物画家・サックス奏者・講師
      </div>
      <HeroButton />
    </div>
  );
}
