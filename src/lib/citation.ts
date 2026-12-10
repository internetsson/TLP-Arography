import type { Proposition, VersionId } from "@/types/book";

export type CitationStyle = "chicago" | "mla" | "apa";

/** A citation as rich text (italics as <em>) and as plain text. */
export type Formatted = { html: string; text: string };

const EDITION_TITLE = "Side-by-Side-by-Side Edition";
const EDITOR = "Kevin C. Klement";

type Source = {
  year: number;
  translatorsLong: string | null;
  translatorsApa: string | null;
  translatorsShort: string | null;
  publisher: string | null;
};

const sources: Record<VersionId, Source> = {
  german: {
    year: 1921,
    translatorsLong: null,
    translatorsApa: null,
    translatorsShort: null,
    publisher: null,
  },
  ogden: {
    year: 1922,
    translatorsLong: "C. K. Ogden",
    translatorsApa: "C. K. Ogden",
    translatorsShort: "Ogden",
    publisher: "Kegan Paul, Trench, Trubner & Co.",
  },
  pmc: {
    year: 1961,
    translatorsLong: "D. F. Pears and B. F. McGuinness",
    translatorsApa: "D. F. Pears & B. F. McGuinness",
    translatorsShort: "Pears and McGuinness",
    publisher: "Routledge & Kegan Paul",
  },
};

function both(parts: Array<string | [string]>): Formatted {
  // Strings are plain; one-element arrays are italic.
  const escape = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    html: parts.map((part) => (Array.isArray(part) ? `<em>${escape(part[0])}</em>` : escape(part))).join(""),
    text: parts.map((part) => (Array.isArray(part) ? part[0] : part)).join(""),
  };
}

function accessedDate(date: Date) {
  const months = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function rangeLabel(first: string, last: string) {
  return first === last ? first : `${first}–${last}`;
}

/** Short parenthetical reference, e.g. (TLP 6.4–6.41, trans. Pears and McGuinness). */
export function inTextReference(version: VersionId, first: string, last: string) {
  const translators = sources[version].translatorsShort;
  return `(TLP ${rangeLabel(first, last)}${translators ? `, trans. ${translators}` : ""})`;
}

export function quotation(version: VersionId, propositions: Proposition[]) {
  const first = propositions[0].number;
  const last = propositions[propositions.length - 1].number;
  const reference = inTextReference(version, first, last);
  if (propositions.length === 1) {
    return `“${propositions[0].text[version]}” ${reference}`;
  }
  const body = propositions.map((item) => `${item.number} ${item.text[version]}`).join("\n");
  return `${body}\n${reference}`;
}

export function comparison(propositions: Proposition[], labels: Record<VersionId, string>) {
  const versions: VersionId[] = ["german", "ogden", "pmc"];
  return propositions
    .map((item) =>
      [
        `TLP ${item.number}`,
        ...versions.map((version) => `${labels[version]}: ${item.text[version]}`),
      ].join("\n"),
    )
    .join("\n\n");
}

export function bibliography(style: CitationStyle, version: VersionId, url: string, now = new Date()): Formatted {
  const source = sources[version];

  if (version === "german") {
    switch (style) {
      case "chicago":
        return both([
          "Wittgenstein, Ludwig. “Logisch-philosophische Abhandlung.” ",
          ["Annalen der Naturphilosophie"],
          ` 14 (1921): 185–262. Cited from `,
          [`Tractatus Logico-Philosophicus: ${EDITION_TITLE}`],
          `, edited by ${EDITOR}. ${url}.`,
        ]);
      case "mla":
        return both([
          "Wittgenstein, Ludwig. “Logisch-philosophische Abhandlung.” ",
          ["Annalen der Naturphilosophie"],
          `, vol. 14, 1921, pp. 185–262. `,
          [`Tractatus Logico-Philosophicus: ${EDITION_TITLE}`],
          `, edited by ${EDITOR}, ${url}. Accessed ${accessedDate(now)}.`,
        ]);
      case "apa":
        return both([
          "Wittgenstein, L. (1921). Logisch-philosophische Abhandlung. ",
          ["Annalen der Naturphilosophie, 14"],
          `, 185–262. ${url}`,
        ]);
    }
  }

  switch (style) {
    case "chicago":
      return both([
        "Wittgenstein, Ludwig. ",
        ["Tractatus Logico-Philosophicus"],
        `. Translated by ${source.translatorsLong}. London: ${source.publisher}, ${source.year}. `,
        [EDITION_TITLE],
        `, edited by ${EDITOR}. ${url}.`,
      ]);
    case "mla":
      return both([
        "Wittgenstein, Ludwig. ",
        ["Tractatus Logico-Philosophicus"],
        `. Translated by ${source.translatorsLong}, ${source.publisher}, ${source.year}. `,
        [EDITION_TITLE],
        `, edited by ${EDITOR}, ${url}. Accessed ${accessedDate(now)}.`,
      ]);
    case "apa":
      return both([
        `Wittgenstein, L. (${source.year}). `,
        ["Tractatus logico-philosophicus"],
        ` (${source.translatorsApa}, Trans.; K. C. Klement, Ed.). ${url} (Original work published 1921)`,
      ]);
  }
}

/** Copies plain text, plus HTML when the browser allows it so italics survive pasting. */
export async function copyRich(value: Formatted | string) {
  const formatted = typeof value === "string" ? { text: value, html: "" } : value;
  if (formatted.html && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([formatted.text], { type: "text/plain" }),
          "text/html": new Blob([formatted.html], { type: "text/html" }),
        }),
      ]);
      return;
    } catch {
      // Fall back to plain text below.
    }
  }
  await navigator.clipboard.writeText(formatted.text);
}
