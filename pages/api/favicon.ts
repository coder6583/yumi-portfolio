import type { NextApiRequest, NextApiResponse } from "next";
import {
  DEFAULT_FAVICON,
  getSiteSettings,
} from "@/functions/firestore/siteSettings";

// Every page points its tab icon here, and this sends the browser on to
// whichever icon is set in the admin page (or the default one).
export default async function handler(
  _req: NextApiRequest,
  res: NextApiResponse
) {
  let url = DEFAULT_FAVICON;
  try {
    url = (await getSiteSettings()).favicon || DEFAULT_FAVICON;
  } catch (e) {
    console.error(e);
  }
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=60");
  res.redirect(302, url);
}
