// What the contact form asks, shared by the form (components/Contact) and
// the server (/api/contact), so both agree on what's valid.

export const CATEGORIES = {
  "sax-lesson": "サックスレッスン",
  "choose-help": "楽器選定",
  "art-lesson": "絵画レッスン",
  "art-request": "絵画製作依頼",
  "sax-request": "演奏依頼",
} as const;
export type Category = keyof typeof CATEGORIES;

export const GENDERS = { male: "男性", female: "女性", other: "その他" } as const;

export const AGES = {
  below10: "10代未満",
  "10": "10代",
  "20": "20代",
  "30": "30代",
  "40": "40代",
  above50: "50代以上",
} as const;

export const INSTRUMENTS = {
  alto: "アルト",
  soprano: "ソプラノ",
  tenor: "テナー",
} as const;

export const LESSON_TERMS = { single: "単発", regularly: "定期" } as const;

export const ART_STYLES = {
  inkwash: "西洋式水墨画",
  monopencil: "白黒鉛筆",
  colorpencil: "色鉛筆",
  waterpaint: "水彩画",
} as const;

type Options = Record<string, string>;

// A question that only appears for some categories
interface DetailField {
  name: "instrument" | "when" | "style" | "cost" | "comments";
  label: string; // used in the emails
  required: boolean;
  options?: Options; // dropdowns
}

const comments = (required: boolean): DetailField => ({
  name: "comments",
  label: "ご要望・メッセージ",
  required,
});

export const CATEGORY_FIELDS: Record<Category, DetailField[]> = {
  "sax-lesson": [
    { name: "instrument", label: "楽器", required: true, options: INSTRUMENTS },
    { name: "when", label: "期間", required: true, options: LESSON_TERMS },
    comments(false),
  ],
  "choose-help": [
    { name: "instrument", label: "楽器の種類", required: true, options: INSTRUMENTS },
    { name: "cost", label: "予算", required: true },
  ],
  "art-lesson": [
    { name: "style", label: "絵の種類", required: true, options: ART_STYLES },
    comments(false),
  ],
  "art-request": [comments(true)],
  "sax-request": [comments(true)],
};

export const LIMITS = {
  name: 100,
  email: 254,
  comments: 5000,
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "１２,０００" / "12000円" → "12000". Empty string if it isn't a number.
export function normalizeCost(value: string): string {
  const halfWidth = value.replace(/[０-９]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0)
  );
  const digits = halfWidth.replace(/[,，\s円]/g, "");
  return /^\d{1,9}$/.test(digits) ? digits : "";
}

// ── server-side validation ─────────────────────────────────────────

export interface ContactSubmission {
  name: string;
  email: string;
  gender: string; // label, or "" if not given
  age: string; // label, or "" if not given
  category: Category;
  categoryLabel: string;
  // The category's questions, in order, as { label, value } for the emails
  details: { label: string; value: string }[];
}

type Result =
  | { ok: true; data: ContactSubmission }
  | { ok: false; error: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optionLabel = (options: Options, v: unknown) =>
  Object.prototype.hasOwnProperty.call(options, str(v))
    ? options[str(v)]
    : "";

export function validateContact(input: unknown): Result {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "invalid request" };
  }
  const body = input as Record<string, unknown>;

  const name = str(body.name);
  if (!name || name.length > LIMITS.name) return { ok: false, error: "name" };

  const email = str(body.email);
  if (email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "email" };
  }

  const category = str(body.category);
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, category)) {
    return { ok: false, error: "category" };
  }
  const cat = category as Category;

  const details: ContactSubmission["details"] = [];
  for (const field of CATEGORY_FIELDS[cat]) {
    let value: string;
    if (field.options) {
      value = optionLabel(field.options, body[field.name]);
    } else if (field.name === "cost") {
      const cost = normalizeCost(str(body.cost));
      value = cost ? `${Number(cost).toLocaleString("ja-JP")}円` : "";
    } else {
      value = str(body[field.name]);
      if (value.length > LIMITS.comments) {
        return { ok: false, error: field.name };
      }
    }
    if (field.required && !value) return { ok: false, error: field.name };
    if (value) details.push({ label: field.label, value });
  }

  return {
    ok: true,
    data: {
      name,
      email,
      gender: optionLabel(GENDERS, body.gender),
      age: optionLabel(AGES, body.age),
      category: cat,
      categoryLabel: CATEGORIES[cat],
      details,
    },
  };
}
