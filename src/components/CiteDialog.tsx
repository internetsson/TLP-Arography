import { useMemo, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { book, getSectionPropositions, propositionMap } from "@/data/book";
import {
  bibliography,
  comparison,
  copyRich,
  quotation,
  rangeLabel,
  type CitationStyle,
  type Formatted,
} from "@/lib/citation";
import type { VersionId } from "@/types/book";

type Props = {
  number: string | null;
  initialVersion: VersionId;
  onClose: () => void;
};

const styles: Array<[CitationStyle, string]> = [
  ["chicago", "Chicago"],
  ["mla", "MLA"],
  ["apa", "APA"],
];

const MAX_RANGE = 40;

export function CiteDialog({ number, initialVersion, onClose }: Props) {
  return (
    <Dialog open={Boolean(number)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="cite-dialog" showCloseButton={false}>
        {number && <CitePanel key={number} number={number} initialVersion={initialVersion} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function CitePanel({ number, initialVersion, onClose }: { number: string; initialVersion: VersionId; onClose: () => void }) {
  const start = propositionMap.get(number)!;
  const [version, setVersion] = useState<VersionId>(initialVersion);
  const [end, setEnd] = useState(number);
  const [style, setStyle] = useState<CitationStyle>("chicago");
  const [copied, setCopied] = useState<string | null>(null);

  const following = useMemo(() => {
    const section = getSectionPropositions(start.section);
    const index = section.findIndex((item) => item.number === number);
    return section.slice(index, index + MAX_RANGE);
  }, [start.section, number]);
  const selected = following.slice(0, following.findIndex((item) => item.number === end) + 1);
  const last = selected[selected.length - 1].number;

  const url = `${window.location.href.split("#")[0]}#/p/${number}`;
  const labels = Object.fromEntries(book.meta.versions.map((item) => [item.id, item.label])) as Record<VersionId, string>;
  const quote = quotation(version, selected);
  const reference = bibliography(style, version, url);
  const compare = comparison(selected, labels);

  const copy = async (id: string, value: Formatted | string) => {
    try {
      await copyRich(value);
      setCopied(id);
      window.setTimeout(() => setCopied((current) => (current === id ? null : current)), 2000);
    } catch {
      setCopied(`${id}-failed`);
    }
  };

  const copyButton = (id: string, value: Formatted | string, label: string) => (
    <button type="button" className="cite-copy" onClick={() => copy(id, value)}>
      {copied === id ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
      <span>{copied === id ? "Copied" : copied === `${id}-failed` ? "Select and copy the text" : label}</span>
    </button>
  );

  return (
    <>
      <div className="panel-heading">
        <div>
          <DialogTitle>Cite {rangeLabel(number, last)}</DialogTitle>
          <DialogDescription>Quotation and reference for your bibliography</DialogDescription>
        </div>
        <button className="icon-control" type="button" onClick={onClose} aria-label="Close citation">
          <X aria-hidden="true" size={19} strokeWidth={1.5} />
        </button>
      </div>

      <div className="cite-options">
        <label>
          <span>Version</span>
          <select value={version} onChange={(event) => setVersion(event.target.value as VersionId)}>
            {book.meta.versions.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Through</span>
          <select value={end} onChange={(event) => setEnd(event.target.value)} disabled={following.length < 2}>
            {following.map((item) => (
              <option key={item.number} value={item.number}>
                {item.number === number ? `${item.number} only` : item.number}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="cite-block" aria-labelledby="cite-quote-heading">
        <div className="cite-block-heading">
          <h3 id="cite-quote-heading">Quotation</h3>
          {copyButton("quote", quote, "Copy quotation")}
        </div>
        <p className="cite-quote" lang={version === "german" ? "de" : "en"}>{quote}</p>
      </section>

      <section className="cite-block" aria-labelledby="cite-reference-heading">
        <div className="cite-block-heading">
          <h3 id="cite-reference-heading">Reference</h3>
          {copyButton("reference", reference, "Copy reference")}
        </div>
        <div className="cite-styles" role="group" aria-label="Citation style">
          {styles.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setStyle(id)} aria-pressed={style === id}>
              {label}
            </button>
          ))}
        </div>
        <p className="cite-reference" dangerouslySetInnerHTML={{ __html: reference.html }} />
      </section>

      <section className="cite-block" aria-labelledby="cite-compare-heading">
        <div className="cite-block-heading">
          <h3 id="cite-compare-heading">All three versions</h3>
          {copyButton("compare", compare, "Copy all three")}
        </div>
        <p className="setting-note">
          The German with both English translations, for notes on how a passage has been translated.
        </p>
      </section>

      <p className="save-status">
        Formulas are copied as plain text, so overlines and special notation may need to be set by hand.
      </p>
    </>
  );
}
