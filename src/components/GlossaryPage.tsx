import { Highlighter, X } from "lucide-react";
import { propositions } from "@/data/book";
import { countMatches, glossary, termPattern, type GlossaryTerm } from "@/data/glossary";

type Props = {
  activeTerm: string | null;
  onHighlight: (term: GlossaryTerm) => void;
  onClear: () => void;
};

const occurrenceCounts = new Map(
  glossary.map((term) => [
    term.id,
    propositions.filter((item) => countMatches(item.text.german, termPattern(term, "german")) > 0).length,
  ]),
);

export function GlossaryPage({ activeTerm, onHighlight, onClear }: Props) {
  return (
    <div className="glossary">
      <p className="glossary-intro">
        The German words the book turns on, how each translation renders them, and why the difference
        matters. Highlight a term to mark it in the text and step through every proposition that uses it.
      </p>
      <dl className="glossary-list">
        {glossary.map((term) => {
          const active = activeTerm === term.id;
          return (
            <div key={term.id} id={`term-${term.id}`} className={`glossary-entry${active ? " is-active" : ""}`}>
              <dt>
                <span lang="de">{term.german}</span>
                <small>
                  {occurrenceCounts.get(term.id)} {occurrenceCounts.get(term.id) === 1 ? "proposition" : "propositions"}
                </small>
              </dt>
              <dd>
                <table className="glossary-renderings">
                  <tbody>
                    <tr>
                      <th scope="row">Ogden</th>
                      <td>{term.renderings.ogden}</td>
                    </tr>
                    <tr>
                      <th scope="row">Pears / McGuinness</th>
                      <td>{term.renderings.pmc}</td>
                    </tr>
                  </tbody>
                </table>
                <p className="glossary-note">{term.note}</p>
                <div className="glossary-actions">
                  <span className="glossary-passages">
                    See{" "}
                    {term.keyPassages.map((number, index) => (
                      <span key={number}>
                        <a href={`#/p/${number}`}>{number}</a>
                        {index < term.keyPassages.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </span>
                  {active ? (
                    <button type="button" className="cite-copy" onClick={onClear}>
                      <X aria-hidden="true" size={16} /> Stop highlighting
                    </button>
                  ) : (
                    <button type="button" className="cite-copy" onClick={() => onHighlight(term)}>
                      <Highlighter aria-hidden="true" size={16} /> Highlight in text
                    </button>
                  )}
                </div>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="save-status">
        Occurrences are counted in the German text, including inflected forms but not compounds, so
        “Satz” does not count “Elementarsatz”. The notes are a starting point for study, not a substitute
        for the scholarly literature.
      </p>
    </div>
  );
}
