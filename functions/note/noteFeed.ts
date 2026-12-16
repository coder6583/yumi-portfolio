import { XMLParser } from "fast-xml-parser";

// Yumi's note account. Her articles are read from its public RSS feed.
export const NOTE_USERNAME = "yuminarita";
export const NOTE_PROFILE_URL = `https://note.com/${NOTE_USERNAME}`;

export interface NotePost {
  title: string;
  link: string; // the article on note.com
  date: number; // ms since epoch
  thumbnail: string; // "" when the article has no header image
  excerpt: string; // plain text from the start of the article
}

const decodeEntities = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");

// note's description is HTML ending in a "続きをみる" (read more) link
function htmlToExcerpt(html: string): string {
  return decodeEntities(
    html
      .replace(/<a[^>]*>\s*続きをみる\s*<\/a>/g, "")
      .replace(/<br\s*\/?>|<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
}

const text = (v: unknown): string =>
  typeof v === "string"
    ? v
    : typeof v === "number"
      ? String(v)
      : v && typeof v === "object" && "#text" in v
        ? String((v as { "#text": unknown })["#text"])
        : "";

// Turns the RSS XML into posts, newest first. Throws if it isn't RSS.
export function parseNoteFeed(xml: string): NotePost[] {
  const parser = new XMLParser({ ignoreAttributes: true });
  const channel = parser.parse(xml)?.rss?.channel;
  if (!channel) throw new Error("not an RSS feed");

  const items = channel.item
    ? Array.isArray(channel.item)
      ? channel.item
      : [channel.item]
    : [];

  return items
    .map((item: Record<string, unknown>) => ({
      title: decodeEntities(text(item.title)).trim(),
      link: text(item.link).trim(),
      date: Date.parse(text(item.pubDate)) || 0,
      thumbnail: text(item["media:thumbnail"]).trim(),
      excerpt: htmlToExcerpt(text(item.description)),
    }))
    .filter((p: NotePost) => p.title && p.link.startsWith("https://note.com/"))
    .sort((a: NotePost, b: NotePost) => b.date - a.date);
}

export async function fetchNotePosts(
  username = NOTE_USERNAME,
): Promise<NotePost[]> {
  // note's CDN can keep serving an old copy of the feed for half an hour
  // or more (separately for compressed and uncompressed requests). A
  // query string that changes every 5 minutes makes it fetch a fresh one,
  // without asking note for a brand-new copy on every single request.
  const window = Math.floor(Date.now() / (5 * 60 * 1000));
  const res = await fetch(`https://note.com/${username}/rss?_=${window}`, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; yumi-studios.com)" },
  });
  if (!res.ok) throw new Error(`note RSS returned ${res.status}`);
  return parseNoteFeed(await res.text());
}
