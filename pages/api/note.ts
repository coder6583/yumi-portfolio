import type { NextApiRequest, NextApiResponse } from "next";
import { NotePost, fetchNotePosts } from "@/functions/note/noteFeed";

// Yumi's latest note articles, for the blog page and the home page.
//
// Vercel's CDN keeps the answer for 15 minutes (so note is asked at most
// about 4 times an hour, however many people visit), and keeps showing
// the last good answer for up to a day while it refreshes in the
// background or if note is down.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ posts: NotePost[]; error?: string }>
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ posts: [], error: "method not allowed" });
  }

  try {
    const posts = await fetchNotePosts();
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=900, stale-while-revalidate=86400"
    );
    return res.status(200).json({ posts });
  } catch (e) {
    console.error("note: failed to load RSS", e);
    // Don't cache failures for long, so it recovers quickly
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.status(502).json({ posts: [], error: "note unavailable" });
  }
}
