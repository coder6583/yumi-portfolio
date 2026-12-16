import { Icon, Image } from "@chakra-ui/react";
import SectionHeader from "../../Common/SectionHeader";
import styles from "./About.module.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AboutData,
  DEFAULT_ABOUT,
  getAbout,
} from "@/functions/firestore/about";

export default function About(): JSX.Element {
  const [about, setAbout] = useState<AboutData | null>(null);

  useEffect(() => {
    getAbout()
      .then(setAbout)
      .catch(() => setAbout(DEFAULT_ABOUT));
  }, []);

  return (
    <div className={styles.parent}>
      <SectionHeader header="ABOUT" subheader="自己紹介" />
      <div className={styles.body}>
        <div className={styles.photo}>
          {about && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={about.photo}
              alt={about.name}
              className={styles.photoImage}
            />
          )}
        </div>
        {about && (
          <div className={styles.text}>
            <div className={styles.name}>{about.name}</div>
            <div className={styles.description}>{about.bio}</div>
          </div>
        )}
      </div>
      <div className={styles.instagram}>
        <div className={styles.words}>BOTANICAL ART:</div>
        <Link href="https://www.instagram.com/yumi.botanical/?hl=en">
          <Image
            width={"24px"}
            height={"24px"}
            src="/images/insta.svg"
            alt="insta"
          />
        </Link>
        /<div className={styles.words}>SAX:</div>
        <Link href="https://www.instagram.com/yumi.sax/?hl=en">
          <Image
            width={"24px"}
            height={"24px"}
            src="/images/insta.svg"
            alt="insta"
          />
        </Link>
      </div>
    </div>
  );
}
