import { useMemo, useState } from "react";
import { Bookmark, ChevronDown, Search, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { book, propositions } from "@/data/book";
import type { Proposition, ReadingState } from "@/types/book";

const childrenMap = new Map<string, Proposition[]>();
for (const proposition of propositions) {
  if (!proposition.parent) continue;
  const siblings = childrenMap.get(proposition.parent) ?? [];
  siblings.push(proposition);
  childrenMap.set(proposition.parent, siblings);
}

const frontMatterLinks = [
  ["#/glossary", "Key terms glossary"],
  ["introduction", "Introduction by Bertrand Russell"],
  ["dedication", "Dedication"],
  ["prefgerman", "Vorwort (German preface)"],
  ["prefogden", "Preface, Ogden translation"],
  ["prefpmc", "Preface, Pears and McGuinness translation"],
  ["pubnotes", "Publication notes"],
];

type TreeItemProps = {
  proposition: Proposition;
  currentNumber: string;
  version: ReadingState["version"];
  onNavigate: () => void;
};

function TreeItem({ proposition, currentNumber, version, onNavigate }: TreeItemProps) {
  const children = childrenMap.get(proposition.number) ?? [];
  const containsCurrent =
    currentNumber === proposition.number || currentNumber.startsWith(`${proposition.number}.`);
  const [expanded, setExpanded] = useState(containsCurrent);

  return (
    <li>
      <div className="tree-row">
        {children.length > 0 ? (
          <button
            type="button"
            className="tree-expander"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-label={`${expanded ? "Collapse" : "Expand"} proposition ${proposition.number}`}
          >
            <ChevronDown aria-hidden="true" size={15} className={expanded ? "expanded" : ""} />
          </button>
        ) : (
          <span className="tree-spacer" aria-hidden="true" />
        )}
        <a
          className="tree-link"
          href={`#/p/${proposition.number}`}
          onClick={onNavigate}
          aria-current={currentNumber === proposition.number ? "location" : undefined}
        >
          <span className="tree-number">{proposition.number}</span>
          <span className="tree-snippet">{proposition.text[version]}</span>
        </a>
      </div>
      {expanded && children.length > 0 && (
        <ul className="tree-children">
          {children.map((child) => (
            <TreeItem
              key={child.number}
              proposition={child}
              currentNumber={currentNumber}
              version={version}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentNumber: string;
  state: ReadingState;
};

export function ContentsDrawer({ open, onOpenChange, currentNumber, state }: Props) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"contents" | "bookmarks">("contents");
  const roots = propositions.filter((proposition) => proposition.level === 0);
  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return [];
    return propositions.filter(
      (proposition) =>
        proposition.number.toLocaleLowerCase().includes(normalized) ||
        proposition.text[state.version].toLocaleLowerCase().includes(normalized),
    );
  }, [query, state.version]);
  const bookmarked = propositions.filter((proposition) => state.bookmarks.includes(proposition.number));
  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="contents-dialog" showCloseButton={false}>
        <div className="panel-heading">
          <div>
            <DialogTitle>Contents</DialogTitle>
            <DialogDescription>Every proposition, in Wittgenstein’s decimal order</DialogDescription>
          </div>
          <button className="icon-control" type="button" onClick={close} aria-label="Close contents">
            <X aria-hidden="true" size={19} strokeWidth={1.5} />
          </button>
        </div>
        <div className="contents-view-switch" aria-label="Contents view">
          <button type="button" onClick={() => setView("contents")} aria-pressed={view === "contents"}>
            Contents
          </button>
          <button type="button" onClick={() => setView("bookmarks")} aria-pressed={view === "bookmarks"}>
            <Bookmark aria-hidden="true" size={15} strokeWidth={1.5} />
            Bookmarks <span>{state.bookmarks.length}</span>
          </button>
        </div>
        {view === "contents" ? (
          <>
            <div className="contents-search">
              <label htmlFor="contents-query">Find a proposition by number or words</label>
              <div>
                <Search aria-hidden="true" size={17} strokeWidth={1.5} />
                <input
                  id="contents-query"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Search ${book.meta.versions.find((item) => item.id === state.version)?.label}`}
                  autoComplete="off"
                />
              </div>
            </div>
            <nav className="contents-scroll" aria-label="Book contents">
              {query.trim() ? (
                <div className="search-results">
                  <p className="results-count" aria-live="polite">
                    {results.length} {results.length === 1 ? "proposition" : "propositions"}
                  </p>
                  {results.length === 0 ? (
                    <p className="empty-state">No proposition contains “{query.trim()}”.</p>
                  ) : (
                    <ul>
                      {results.map((proposition) => (
                        <li key={proposition.number}>
                          <a href={`#/p/${proposition.number}`} onClick={close}>
                            <span className="tree-number">{proposition.number}</span>
                            <span>{proposition.text[state.version]}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <>
                  <ul className="contents-tree">
                    {roots.map((proposition) => (
                      <TreeItem
                        key={proposition.number}
                        proposition={proposition}
                        currentNumber={currentNumber}
                        version={state.version}
                        onNavigate={close}
                      />
                    ))}
                  </ul>
                  <div className="frontmatter-links">
                    <h3>Glossary, prefaces and introduction</h3>
                    <ul>
                      {frontMatterLinks.map(([slug, title]) => (
                        <li key={slug}>
                          <a href={slug.startsWith("#") ? slug : `#/frontmatter/${slug}`} onClick={close}>{title}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </nav>
          </>
        ) : (
          <div className="contents-scroll bookmarks-list">
            <h3>Saved propositions</h3>
            {bookmarked.length === 0 ? (
              <div className="empty-state">
                <Bookmark aria-hidden="true" size={24} strokeWidth={1.2} />
                <p>No bookmarks yet.</p>
                <p>Select the bookmark icon beside a proposition to keep it here.</p>
              </div>
            ) : (
              <ul>
                {bookmarked.map((proposition) => (
                  <li key={proposition.number}>
                    <a href={`#/p/${proposition.number}`} onClick={close}>
                      <span className="tree-number">{proposition.number}</span>
                      <span>{proposition.text[state.version]}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
