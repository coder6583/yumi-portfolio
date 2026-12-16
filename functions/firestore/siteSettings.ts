import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firestore";

// Images the admin can change. An empty value means "use the default".
export interface SiteSettings {
  heroImage?: string; // big round image at the top of the home page
  favicon?: string; // icon shown in the browser tab
}

export const DEFAULT_HERO_IMAGE = "/images/yumi_flower_circle.jpg";
export const DEFAULT_FAVICON = "/favicon.ico";

const settingsDoc = () => doc(db, "settings", "site");

export async function getSiteSettings(): Promise<SiteSettings> {
  const snap = await getDoc(settingsDoc());
  return (snap.data() as SiteSettings | undefined) ?? {};
}

export async function updateSiteSettings(updates: SiteSettings) {
  await setDoc(settingsDoc(), updates, { merge: true });
}
