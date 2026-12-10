import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { propositions } from "@/data/book";
import type { GlossaryTerm } from "@/data/glossary";
import type { VersionId } from "@/types/book";

type Props = {
  term: GlossaryTerm;
  occurrences: string[];
  currentNumber: string;
  version: VersionId;
  parallel: boolean;
  onClose: () => void;
};

const order = new Map(propositions.map((item, index) => [item.number, index]));

export function TermBar({ term, occurrences, currentNumber, version, parallel, onClose }: Props) {
  const here = order.get(currentNumber) ?? 0;
  const previous = [...occurrences].reverse().find((number) => (order.get(number) ?? 0) < here);
  const next = occurrences.find((number) => (order.get(number) ?? 0) > here);
  const position = occurrences.indexOf(currentNumber);
  const rendering = parallel || version === "german" ? null : term.renderings[version];

  return (
    <div className="term-bar" role="region" aria-label={`Highlighting ${term.german}`}>
      <a className="term-bar-name" href={`#/glossary?term=${term.id}`}>
        <span lang="de">{term.german}</span>
        {rendering && <small>{rendering}</small>}
      </a>
      <span className="term-bar-count" aria-live="polite">
        {position >= 0 ? `${position + 1} of ${occurrences.length}` : `${occurrences.length} uses`}
      </span>
      <div className="term-bar-steps">
        {previous ? (
          <a href={`#/p/${previous}`} aria-label={`Previous use, ${previous}`}>
            <ChevronLeft aria-hidden="true" size={17} />
          </a>
        ) : (
          <span aria-hidden="true"><ChevronLeft size={17} /></span>
        )}
        {next ? (
          <a href={`#/p/${next}`} aria-label={`Next use, ${next}`}>
            <ChevronRight aria-hidden="true" size={17} />
          </a>
        ) : (
          <span aria-hidden="true"><ChevronRight size={17} /></span>
        )}
        <button type="button" onClick={onClose} aria-label="Stop highlighting">
          <X aria-hidden="true" size={17} />
        </button>
      </div>
    </div>
  );
}
