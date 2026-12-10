import { BookA, Columns3, List, Moon, Settings2, Sun } from "lucide-react";
import type { ReadingState } from "@/types/book";

type Props = {
  state: ReadingState;
  wide: boolean;
  onContents: () => void;
  onSettings: () => void;
  onParallel: () => void;
  onTheme: () => void;
};

export function ReaderHeader({ state, wide, onContents, onSettings, onParallel, onTheme }: Props) {
  return (
    <header className="reader-header">
      <a className="wordmark" href="#/p/1" aria-label="Tractatus, return to proposition 1">
        <span className="wordmark-title">Tractatus</span>
        <span className="wordmark-subtitle">Logico-Philosophicus</span>
      </a>
      <nav className="header-actions" aria-label="Reading controls">
        <button className="text-control contents-control" type="button" onClick={onContents} aria-label="Contents">
          <List aria-hidden="true" size={18} strokeWidth={1.6} />
          <span>Contents</span>
        </button>
        <a className="text-control terms-control" href="#/glossary" aria-label="Key terms glossary" title="Key terms glossary">
          <BookA aria-hidden="true" size={18} strokeWidth={1.6} />
          <span>Key terms</span>
        </a>
        {wide && (
          <button
            className="text-control parallel-control"
            type="button"
            onClick={onParallel}
            aria-pressed={state.parallel}
          >
            <Columns3 aria-hidden="true" size={18} strokeWidth={1.6} />
            <span>{state.parallel ? "Single text" : "Side by side"}</span>
          </button>
        )}
        <button className="icon-control" type="button" onClick={onSettings} aria-label="Reading settings">
          <Settings2 aria-hidden="true" size={18} strokeWidth={1.6} />
        </button>
        <button
          className="icon-control theme-control"
          type="button"
          onClick={onTheme}
          aria-label={`Use ${state.theme === "light" ? "dark" : "light"} reading mode`}
        >
          {state.theme === "light" ? (
            <Moon aria-hidden="true" size={18} strokeWidth={1.6} />
          ) : (
            <Sun aria-hidden="true" size={18} strokeWidth={1.6} />
          )}
        </button>
      </nav>
    </header>
  );
}
