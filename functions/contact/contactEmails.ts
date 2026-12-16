import { ContactSubmission } from "./contactFields";

// The two emails sent for each inquiry: a notification to Yumi, and an
// automatic "we got your message" reply to the visitor.

export const SITE_URL = "https://yumi-studios.com";

interface Email {
  subject: string;
  text: string;
  html: string;
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Every answer, in the order they appear on the form
function rows(s: ContactSubmission): [string, string][] {
  return [
    ["お名前", s.name],
    ["Eメール", s.email],
    ["カテゴリー", s.categoryLabel],
    ...s.details.map((d): [string, string] => [d.label, d.value]),
    ["性別", s.gender || "（未回答）"],
    ["年齢区分", s.age || "（未回答）"],
  ];
}

const rowsText = (s: ContactSubmission) =>
  rows(s)
    .map(([label, value]) =>
      value.includes("\n") ? `■ ${label}\n${value}` : `■ ${label}：${value}`
    )
    .join("\n");

const rowsHtml = (s: ContactSubmission) =>
  `<table style="border-collapse:collapse;width:100%;max-width:560px;font-size:14px;">${rows(
    s
  )
    .map(
      ([label, value]) =>
        `<tr><th style="text-align:left;vertical-align:top;white-space:nowrap;padding:8px 12px;background:#f3f7f7;border:1px solid #dde5e5;font-weight:600;">${escapeHtml(
          label
        )}</th><td style="padding:8px 12px;border:1px solid #dde5e5;white-space:pre-wrap;">${escapeHtml(
          value
        )}</td></tr>`
    )
    .join("")}</table>`;

const wrapHtml = (inner: string) =>
  `<div style="font-family:'Hiragino Sans','Yu Gothic',sans-serif;color:#222;line-height:1.7;">${inner}</div>`;

const formatJst = (date: Date) =>
  date.toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo",
    dateStyle: "long",
    timeStyle: "short",
  });

export function notificationEmail(
  s: ContactSubmission,
  receivedAt: Date
): Email {
  const subject = `【お問い合わせ】${s.categoryLabel} – ${s.name} 様`;
  const intro = `ホームページからお問い合わせがありました。（${formatJst(
    receivedAt
  )}）`;
  const replyNote = `このメールに返信すると、${s.name} 様（${s.email}）に直接届きます。`;

  return {
    subject,
    text: `${intro}\n\n${rowsText(s)}\n\n${replyNote}\n`,
    html: wrapHtml(
      `<p>${escapeHtml(intro)}</p>${rowsHtml(s)}<p style="color:#666;font-size:13px;margin-top:16px;">${escapeHtml(
        replyNote
      )}</p>`
    ),
  };
}

export function autoReplyEmail(s: ContactSubmission): Email {
  const subject = "【Yumi Narita】お問い合わせありがとうございます";
  const paragraphs = [
    `${s.name} 様`,
    "このたびは、お問い合わせいただきありがとうございます。\n以下の内容で受け付けいたしました。",
    "内容を確認のうえ、2〜3日以内にご連絡いたします。\nしばらく経っても返信がない場合は、お手数ですがこのメールにご返信ください。",
  ];
  const signature = `成田由美 / Yumi Narita\n${SITE_URL}`;
  const footnote =
    "※このメールはお問い合わせいただいた方に自動でお送りしています。\n　このメールにご返信いただくと、成田に直接届きます。";

  return {
    subject,
    text: `${paragraphs.join("\n\n")}\n\n―― お問い合わせ内容 ――\n${rowsText(
      s
    )}\n――――――――――\n\n${signature}\n\n${footnote}\n`,
    html: wrapHtml(
      `${paragraphs
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
        .join("")}<p style="margin-top:24px;font-weight:600;">お問い合わせ内容</p>${rowsHtml(
        s
      )}<p style="margin-top:24px;">${escapeHtml(signature).replace(
        /\n/g,
        "<br>"
      )}</p><p style="color:#888;font-size:12px;">${escapeHtml(
        footnote
      ).replace(/\n/g, "<br>")}</p>`
    ),
  };
}
