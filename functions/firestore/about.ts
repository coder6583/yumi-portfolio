import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firestore";

// The ABOUT section at the bottom of the home page.
export interface AboutData {
  photo: string;
  name: string;
  bio: string; // plain text; blank lines separate paragraphs
}

// What the section showed before it became editable. Used until the
// admin saves something.
export const DEFAULT_ABOUT: AboutData = {
  photo: "/images/yumi_circle.png",
  name: "成田由美",
  bio: [
    "成田由美は、2012年に米国ニューヨーク州立ニューヨーク植物園のボタニカルアートコースにて、サイエンスドローイングである、植物画＝ボタニカルアートを描き始めた。",
    "",
    "2015年7月に家族と共に日本に帰国した為、NYBGは休学していたが、コロナ禍のシャットダウンの為オンクラスとなった同コースに2020年12月より再度受講開始。2023年6月2日に同コースを終了。と同時に鉛筆画、色鉛筆画、インク画、ボタニカルジャーナル(optional)、水彩画を網羅するプログラムを持つボタニカルアートコースのサーティフィケイトを取得した。",
  ].join("\n"),
};

const aboutDoc = () => doc(db, "settings", "about");

export async function getAbout(): Promise<AboutData> {
  const snap = await getDoc(aboutDoc());
  const saved = (snap.data() ?? {}) as Partial<AboutData>;
  return {
    photo: saved.photo || DEFAULT_ABOUT.photo,
    name: saved.name ?? DEFAULT_ABOUT.name,
    bio: saved.bio ?? DEFAULT_ABOUT.bio,
  };
}

export async function saveAbout(about: AboutData) {
  await setDoc(aboutDoc(), about);
}
