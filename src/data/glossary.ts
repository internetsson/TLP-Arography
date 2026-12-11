import type { VersionId } from "@/types/book";

export type GlossaryTerm = {
  id: string;
  german: string;
  renderings: Record<Exclude<VersionId, "german">, string>;
  note: string;
  /** Where the term is introduced or matters most. */
  keyPassages: string[];
  /** Patterns (case-insensitive, matched at a word start) for each version. */
  patterns: Record<VersionId, string>;
  /** Matches preceded by this text are skipped, per version. */
  excludeAfter?: Partial<Record<VersionId, string>>;
};

// Every pattern must start a word: a letter or hyphen may not come before it, so
// compounds such as "Elementarsatz" are not counted as "Satz", nor "unsinnig" as
// "Sinn". This is checked in code rather than with a regex lookbehind, which
// older phone browsers (Safari before iOS 16.4) cannot parse.
const W = "";
const E = "(?![\\p{L}])";

export const glossary: GlossaryTerm[] = [
  {
    id: "sachverhalt",
    german: "Sachverhalt",
    renderings: { ogden: "atomic fact", pmc: "state of affairs" },
    note:
      "The most contested rendering in the book. Ogden, following Russell, writes “atomic fact”; Pears and McGuinness write “state of affairs”. Ogden uses “state of affairs” too, but for a different word, Sachlage, so the same English phrase means different things in the two versions.",
    keyPassages: ["2", "2.01", "2.04", "4.21"],
    patterns: {
      german: `${W}Sachverhalt\\p{L}*`,
      ogden: `${W}atomic facts?${E}`,
      pmc: `${W}states? of affairs${E}`,
    },
  },
  {
    id: "sachlage",
    german: "Sachlage",
    renderings: { ogden: "state of affairs", pmc: "situation" },
    note:
      "A possible combination of states of affairs, the kind of thing a picture or proposition presents. Pears and McGuinness keep it apart from Sachverhalt with “situation”; Ogden’s “state of affairs” here is easily confused with Pears and McGuinness’s rendering of Sachverhalt.",
    keyPassages: ["2.0121", "2.11", "2.202", "4.021"],
    patterns: {
      german: `${W}Sachlage\\p{L}*`,
      ogden: `${W}states? of affairs${E}`,
      pmc: `${W}situations?${E}`,
    },
  },
  {
    id: "tatsache",
    german: "Tatsache",
    renderings: { ogden: "fact", pmc: "fact" },
    note:
      "What is the case: the existence of states of affairs (2). The world is the totality of facts, not of things (1.1). Both translations agree, though Ogden’s “atomic fact” for Sachverhalt can make the two words look more alike than they are.",
    keyPassages: ["1.1", "2", "2.034", "2.141"],
    patterns: {
      german: `${W}Tatsache\\p{L}*`,
      ogden: `${W}facts?${E}`,
      pmc: `${W}facts?${E}`,
    },
    excludeAfter: { ogden: "atomic " },
  },
  {
    id: "gegenstand",
    german: "Gegenstand",
    renderings: { ogden: "object", pmc: "object" },
    note:
      "The simple constituents of states of affairs (2.01–2.02). Objects form the substance of the world and are what names stand for (3.203).",
    keyPassages: ["2.01", "2.02", "2.021", "3.203"],
    patterns: {
      german: `${W}Gegenst[aä]nd\\p{L}*`,
      ogden: `${W}objects?${E}`,
      pmc: `${W}objects?${E}`,
    },
  },
  {
    id: "bild",
    german: "Bild",
    renderings: { ogden: "picture", pmc: "picture" },
    note:
      "The centre of the picture theory, from 2.1 onward: we picture facts to ourselves, and a proposition is a picture of reality (4.01). Both translations say “picture”.",
    keyPassages: ["2.1", "2.12", "2.17", "4.01"],
    patterns: {
      german: `${W}Bild(?:e|er|ern|es|s)?${E}`,
      ogden: `${W}pictures?${E}`,
      pmc: `${W}pictures?${E}`,
    },
  },
  {
    id: "satz",
    german: "Satz",
    renderings: { ogden: "proposition", pmc: "proposition" },
    note:
      "In German Satz means both “sentence” and “proposition”. Both translations almost always choose “proposition”, which settles a question the German leaves open: whether Wittgenstein means a sign, its sense, or both.",
    keyPassages: ["3.1", "3.12", "4", "4.01"],
    patterns: {
      german: `${W}S[aä]tz(?:e|es|en)?${E}`,
      ogden: `${W}propositions?${E}`,
      pmc: `${W}propositions?${E}`,
    },
  },
  {
    id: "elementarsatz",
    german: "Elementarsatz",
    renderings: { ogden: "elementary proposition", pmc: "elementary proposition" },
    note:
      "The simplest kind of proposition, which asserts the existence of a state of affairs (4.21). Every proposition is a truth-function of elementary propositions (5).",
    keyPassages: ["4.21", "4.211", "5", "5.134"],
    patterns: {
      german: `${W}Elementars[aä]tz\\p{L}*`,
      ogden: `${W}elementary propositions?${E}`,
      pmc: `${W}elementary propositions?${E}`,
    },
  },
  {
    id: "sinn",
    german: "Sinn",
    renderings: { ogden: "sense", pmc: "sense" },
    note:
      "What a picture or proposition represents (2.221). A proposition shows its sense (4.022). Compare sinnlos and unsinnig, which are about lacking it.",
    keyPassages: ["2.221", "3.13", "4.022", "4.061"],
    patterns: {
      german: `${W}Sinn(?:e|es|s)?${E}`,
      ogden: `${W}sense${E}`,
      pmc: `${W}sense${E}`,
    },
  },
  {
    id: "sinnlos",
    german: "sinnlos",
    renderings: { ogden: "without sense, senseless", pmc: "lacking sense, having no sense" },
    note:
      "Tautologies and contradictions are sinnlos: they say nothing, yet they are part of the symbolism and are not nonsense (4.461, 4.4611). Pears and McGuinness keep it apart with “lack sense”, “have no sense” or “without sense”. Ogden writes “without sense” at 4.461 but “senseless” at 5.132 and 5.1362, the same word he uses for unsinnig.",
    keyPassages: ["4.461", "5.132", "5.1362", "5.5351"],
    patterns: {
      german: `${W}[Ss]innlos\\p{L}*`,
      ogden: `${W}senseless(?:ness)?${E}|${W}without sense${E}`,
      pmc: `${W}(?:lacks?|lacking|ha(?:ve|s|ving) no) sense${E}|${W}without sense${E}`,
    },
  },
  {
    id: "unsinnig",
    german: "unsinnig / Unsinn",
    renderings: { ogden: "senseless, nonsense", pmc: "nonsensical, nonsense" },
    note:
      "Nonsense: an attempt to say what cannot be said. Most philosophical propositions are unsinnig (4.003), and so, in the end, are the book’s own (6.54). Pears and McGuinness write “nonsensical” throughout. Ogden mostly writes “senseless”, including at 4.003 and 6.54, so in his version the ladder’s propositions sound like tautologies rather than nonsense.",
    keyPassages: ["4.003", "4.4611", "5.473", "6.54"],
    patterns: {
      german: `${W}[Uu]nsinn\\p{L}*`,
      ogden: `${W}senseless${E}|${W}nonsens\\p{L}*`,
      pmc: `${W}nonsens\\p{L}*`,
    },
  },
  {
    id: "zeigen",
    german: "zeigen",
    renderings: { ogden: "show", pmc: "show, make manifest" },
    note:
      "The other half of the saying/showing distinction: what can be shown cannot be said (4.1212). Ogden keeps “show” almost everywhere. Pears and McGuinness vary it, so the theme is easier to miss in their version: at 6.522 “Dies zeigt sich” becomes “They make themselves manifest”.",
    keyPassages: ["4.022", "4.121", "4.1212", "6.522"],
    patterns: {
      german: `${W}(?:zeig|gezeig|aufzeig)\\p{L}*`,
      ogden: `${W}(?:show|shows|showing|shown)${E}`,
      pmc: `${W}(?:show|shows|showing|shown)${E}|${W}(?:make|makes|made) (?:itself|themselves) manifest${E}|${W}manifest${E}`,
    },
  },
  {
    id: "sagen",
    german: "sagen",
    renderings: { ogden: "say", pmc: "say" },
    note:
      "What can be said at all can be said clearly (Preface); what cannot be said is passed over in silence (7). Read together with zeigen.",
    keyPassages: ["4.022", "4.1212", "5.62", "6.53"],
    patterns: {
      german: `${W}(?:sag|gesag)(?:en|t|te|ten|bar|barkeit)?${E}`,
      ogden: `${W}(?:say|says|saying|said)${E}`,
      pmc: `${W}(?:say|says|saying|said)${E}`,
    },
  },
  {
    id: "welt",
    german: "Welt",
    renderings: { ogden: "world", pmc: "world" },
    note:
      "The world is all that is the case (1), the totality of facts (1.1). The limits of my language mean the limits of my world (5.6).",
    keyPassages: ["1", "1.1", "5.6", "6.41"],
    patterns: {
      german: `${W}Welt${E}`,
      ogden: `${W}worlds?${E}`,
      pmc: `${W}worlds?${E}`,
    },
  },
  {
    id: "wirklichkeit",
    german: "Wirklichkeit",
    renderings: { ogden: "reality", pmc: "reality" },
    note:
      "Reality includes the non-existence of states of affairs as well as their existence (2.06), and is what a picture or proposition is compared with (2.21, 4.05). Distinct from Welt.",
    keyPassages: ["2.06", "2.063", "2.21", "4.05"],
    patterns: {
      german: `${W}Wirklichkeit${E}`,
      ogden: `${W}reality${E}`,
      pmc: `${W}reality${E}`,
    },
  },
  {
    id: "wahrheitsfunktion",
    german: "Wahrheitsfunktion",
    renderings: { ogden: "truth-function", pmc: "truth-function" },
    note:
      "A proposition is a truth-function of elementary propositions (5). Section 5 builds the whole of logic from this idea, ending in the general form of a proposition (6).",
    keyPassages: ["5", "5.1", "5.3", "6"],
    patterns: {
      german: `${W}Wahrheitsfunktion\\p{L}*`,
      ogden: `${W}truth-functions?${E}`,
      pmc: `${W}truth-functions?${E}`,
    },
  },
  {
    id: "tautologie",
    german: "Tautologie",
    renderings: { ogden: "tautology", pmc: "tautology" },
    note:
      "A proposition true for every possible combination of truth-values (4.46). The propositions of logic are tautologies (6.1): they say nothing.",
    keyPassages: ["4.46", "4.461", "6.1", "6.1221"],
    patterns: {
      german: `${W}Tautologi\\p{L}*`,
      ogden: `${W}tautolog\\p{L}*`,
      pmc: `${W}tautolog\\p{L}*`,
    },
  },
  {
    id: "scheinsatz",
    german: "Scheinsatz",
    renderings: { ogden: "pseudo-proposition", pmc: "pseudo-proposition" },
    note:
      "A sentence that looks like a proposition but is not one, such as those of mathematics (6.2) or statements about formal concepts (4.1272).",
    keyPassages: ["4.1272", "5.534", "5.535", "6.2"],
    patterns: {
      german: `${W}Scheins[aä]tz\\p{L}*`,
      ogden: `${W}pseudo-propositions?${E}`,
      pmc: `${W}pseudo-propositions?${E}`,
    },
  },
  {
    id: "mystische",
    german: "das Mystische",
    renderings: { ogden: "the mystical", pmc: "the mystical" },
    note:
      "Not how the world is, but that it is (6.44). There are things that cannot be put into words; they make themselves manifest (6.522).",
    keyPassages: ["6.44", "6.45", "6.522"],
    patterns: {
      german: `${W}[Mm]ystisch\\p{L}*`,
      ogden: `${W}mystical${E}`,
      pmc: `${W}mystical${E}`,
    },
  },
];

export const glossaryMap = new Map(glossary.map((term) => [term.id, term]));

const cache = new Map<string, RegExp | null>();
function compiled(term: GlossaryTerm, version: VersionId) {
  const key = `${term.id}:${version}`;
  if (!cache.has(key)) {
    let pattern: RegExp | null = null;
    try {
      pattern = new RegExp(term.patterns[version], "giu");
    } catch {
      // A browser that cannot parse the pattern simply shows no highlights.
    }
    cache.set(key, pattern);
  }
  return cache.get(key) ?? null;
}

const letterOrHyphen = /[\p{L}-]/u;

/** Start and end offsets of each whole-word match of a term in plain text. */
export function findMatches(text: string, term: GlossaryTerm, version: VersionId) {
  const pattern = compiled(term, version);
  if (!pattern) return [];
  const exclude = term.excludeAfter?.[version];
  const found: Array<[number, number]> = [];
  pattern.lastIndex = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match[0] === "") {
      pattern.lastIndex += 1;
      continue;
    }
    const start = match.index;
    const before = start > 0 ? text[start - 1] : "";
    if (before && letterOrHyphen.test(before)) continue;
    if (exclude && text.slice(Math.max(0, start - exclude.length), start).toLowerCase() === exclude) continue;
    found.push([start, start + match[0].length]);
  }
  return found;
}

export function countMatches(text: string, term: GlossaryTerm, version: VersionId) {
  return findMatches(text, term, version).length;
}

/** Wraps matches in <mark>, leaving HTML tags untouched. */
export function highlightHtml(html: string, term: GlossaryTerm, version: VersionId) {
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith("<")) return part;
      const matches = findMatches(part, term, version);
      if (matches.length === 0) return part;
      let out = "";
      let cursor = 0;
      for (const [start, end] of matches) {
        out += `${part.slice(cursor, start)}<mark class="term-mark">${part.slice(start, end)}</mark>`;
        cursor = end;
      }
      return out + part.slice(cursor);
    })
    .join("");
}
