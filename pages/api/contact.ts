import type { NextApiRequest, NextApiResponse } from "next";
import { Resend } from "resend";
import { FieldValue } from "firebase-admin/firestore";
import { validateContact } from "@/functions/contact/contactFields";
import {
  autoReplyEmail,
  notificationEmail,
} from "@/functions/contact/contactEmails";
import { getAdminDb } from "@/functions/firebaseAdmin";

// Receives the contact form:
//   1. filters out spam
//   2. checks every answer again (never trust the browser)
//   3. saves the inquiry to Firestore, so nothing is lost if email fails
//   4. emails Yumi, and sends the visitor an automatic reply
//
// Settings (.env.local / Vercel):
//   RESEND_API_KEY             Resend API key
//   CONTACT_FROM_EMAIL         sender, e.g. "Yumi Narita <contact@yumi-studios.com>"
//   CONTACT_NOTIFY_EMAIL       where Yumi's notifications go
//   CONTACT_AUTOREPLY_ENABLED  "true" once the domain is verified in Resend
//   FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY
//                              service account, for saving to Firestore

type Status = "sent" | "failed" | "skipped";

// ── spam protection ────────────────────────────────────────────────

// Real people take a few seconds to fill in the form; bots don't.
const MIN_FILL_TIME_MS = 3000;

// At most 5 inquiries per 10 minutes from one IP address. Kept in memory,
// so it's per server instance — a speed bump for bots, not a hard limit.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  times.push(now);
  recent.set(ip, times);
  return times.length > RATE_LIMIT;
}

function clientIp(req: NextApiRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return first?.split(",")[0].trim() || req.socket.remoteAddress || "unknown";
}

// ── handler ────────────────────────────────────────────────────────

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method not allowed" });
  }

  if (isRateLimited(clientIp(req))) {
    return res.status(429).json({ error: "too many requests" });
  }

  const body = (req.body ?? {}) as Record<string, unknown>;

  // Hidden "website" field: invisible to people, but bots fill it in.
  // Pretend it worked so they don't try again.
  const filledTooFast =
    typeof body.elapsedMs !== "number" || body.elapsedMs < MIN_FILL_TIME_MS;
  if (body.website || filledTooFast) {
    return res.status(200).json({ ok: true, autoReply: false });
  }

  const result = validateContact(body);
  if (!result.ok) {
    return res.status(400).json({ error: "invalid", field: result.error });
  }
  const submission = result.data;
  const receivedAt = new Date();

  // 1. Save to Firestore
  const db = getAdminDb();
  let docRef: FirebaseFirestore.DocumentReference | null = null;
  if (db) {
    try {
      docRef = await db.collection("contacts").add({
        ...submission,
        createdAt: FieldValue.serverTimestamp(),
        notification: "pending",
        autoReply: "pending",
      });
    } catch (e) {
      console.error("contact: failed to save to Firestore", e);
    }
  } else {
    console.warn("contact: Firebase service account not configured");
  }

  // 2. Emails
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL || "Yumi Narita <onboarding@resend.dev>";
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL;
  const autoReplyEnabled = process.env.CONTACT_AUTOREPLY_ENABLED === "true";
  const resend = apiKey ? new Resend(apiKey) : null;

  // Yumi's notifications use a different sender name: mail from "Yumi
  // Narita" to Yumi's own inbox looks like impersonation to spam filters.
  const fromAddress = from.match(/<([^>]+)>/)?.[1] ?? from;
  const notificationFrom = `ホームページお問い合わせ <${fromAddress}>`;

  async function send(
    to: string,
    replyTo: string,
    email: { subject: string; text: string; html: string },
    sender = from
  ): Promise<Status> {
    if (!resend) return "skipped";
    try {
      const { error } = await resend.emails.send({
        from: sender,
        to,
        replyTo,
        ...email,
      });
      if (error) {
        console.error("contact: Resend error", error);
        return "failed";
      }
      return "sent";
    } catch (e) {
      console.error("contact: failed to send email", e);
      return "failed";
    }
  }

  if (!resend) console.warn("contact: RESEND_API_KEY not configured");

  const notification: Status = notifyTo
    ? await send(
        notifyTo,
        submission.email,
        notificationEmail(submission, receivedAt),
        notificationFrom
      )
    : "skipped";

  const autoReply: Status =
    autoReplyEnabled && notifyTo
      ? await send(submission.email, notifyTo, autoReplyEmail(submission))
      : "skipped";

  if (docRef) {
    try {
      await docRef.update({ notification, autoReply });
    } catch (e) {
      console.error("contact: failed to update email status", e);
    }
  }

  // Only report failure if the inquiry would otherwise be lost
  if (!docRef && notification !== "sent") {
    return res.status(500).json({ error: "could not deliver" });
  }

  return res.status(200).json({ ok: true, autoReply: autoReply === "sent" });
}
