export type VersionId = "german" | "ogden" | "pmc";
export type Theme = "light" | "dark";

export type Version = {
  id: VersionId;
  label: string;
  short: string;
  language: string;
  credit: string;
};

export type FootnoteMarker = {
  id: string;
  marker: string;
};

export type Proposition = {
  number: string;
  section: number;
  level: number;
  parent: string | null;
  content: Record<VersionId, string>;
  text: Record<VersionId, string>;
  notes: Partial<Record<VersionId, FootnoteMarker[]>>;
};

export type FrontMatter = {
  title: string;
  subtitle: string;
  html: string;
};

export type Book = {
  meta: {
    title: string;
    author: string;
    edition: string;
    editor: string;
    source: string;
    propositionCount: number;
    versions: Version[];
  };
  propositions: Proposition[];
  footnotes: Record<string, { version: VersionId; html: string }>;
  frontMatter: Record<string, FrontMatter>;
};

export type ReadingPreferences = {
  fontSize: number;
  theme: Theme;
  version: VersionId;
  parallel: boolean;
};

export type ReadingState = ReadingPreferences & {
  bookmarks: string[];
  lastProposition: string;
  /** Glossary term highlighted in the text, if any. */
  term: string | null;
};
