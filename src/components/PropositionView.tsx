import { Bookmark, Link2, Quote } from "lucide-react";
import { highlightHtml, termPattern, type GlossaryTerm } from "@/data/glossary";
import type { Proposition, Version, VersionId } from "@/types/book";

type Props = {
  proposition: Proposition;
  activeVersion: VersionId;
  versions: Version[];
  current: boolean;
  bookmarked: boolean;
  onBookmark: (number: string) => void;
  onCopy: (number: string) => void;
  onCite: (number: string) => void;
  term?: GlossaryTerm;
  onFootnote: (id: string) => void;
};

export function PropositionView({
  proposition,
  activeVersion,
  versions,
  current,
  bookmarked,
  onBookmark,
  onCopy,
  onCite,
  term,
  onFootnote,
}: Props) {
  const markers = proposition.notes[activeVersion] ?? [];

  return (
    <article
      id={`proposition-${proposition.number}`}
      className={`proposition${current ? " is-current" : ""}${bookmarked ? " is-bookmarked" : ""}`}
      data-level={proposition.level}
      data-number={proposition.number}
      aria-labelledby={`number-${proposition.number}`}
    >
      <h2 className="proposition-number" id={`number-${proposition.number}`}>
        <a
          href={`#/p/${proposition.number}`}
          aria-label={`Proposition ${proposition.number}`}
          aria-current={current ? "location" : undefined}
        >
          {proposition.number}
        </a>
        {markers.map(note => (
          <button
            className="footnote-marker"
            key={note.id}
            type="button"
            onClick={() => onFootnote(note.id)}
            aria-label={`Read footnote ${note.marker} for proposition ${proposition.number}`}
          >
            {note.marker}
          </button>
        ))}
      </h2>
      <div
        className={`proposition-body${versions.length > 1 ? " parallel-body" : ""}`}
      >
        {versions.map(version => (
          <div
            key={version.id}
            className="source-content"
            lang={version.language}
            data-version={version.id}
            dangerouslySetInnerHTML={{
              __html: term
                ? highlightHtml(proposition.content[version.id], termPattern(term, version.id))
                : proposition.content[version.id],
            }}
          />
        ))}
      </div>
      <div
        className="proposition-tools"
        aria-label={`Tools for proposition ${proposition.number}`}
      >
        <button
          type="button"
          onClick={() => onBookmark(proposition.number)}
          aria-label={`${bookmarked ? "Remove" : "Add"} bookmark for proposition ${proposition.number}`}
          aria-pressed={bookmarked}
        >
          <Bookmark
            aria-hidden="true"
            size={17}
            strokeWidth={1.4}
            fill={bookmarked ? "currentColor" : "none"}
          />
        </button>
        <button
          type="button"
          onClick={() => onCopy(proposition.number)}
          aria-label={`Copy direct link to proposition ${proposition.number}`}
        >
          <Link2 aria-hidden="true" size={17} strokeWidth={1.4} />
        </button>
        <button
          type="button"
          onClick={() => onCite(proposition.number)}
          aria-label={`Cite proposition ${proposition.number}`}
        >
          <Quote aria-hidden="true" size={16} strokeWidth={1.4} />
        </button>
      </div>
    </article>
  );
}
