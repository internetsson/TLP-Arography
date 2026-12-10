import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router";
import { ChapterRail } from "@/components/ChapterRail";
import { ContentsDrawer } from "@/components/ContentsDrawer";
import { CiteDialog } from "@/components/CiteDialog";
import { FootnoteDialog } from "@/components/FootnoteDialog";
import { GlossaryPage } from "@/components/GlossaryPage";
import { TermBar } from "@/components/TermBar";
import { PropositionView } from "@/components/PropositionView";
import { ReaderHeader } from "@/components/ReaderHeader";
import { SettingsDialog } from "@/components/SettingsDialog";
import {
  book,
  getAdjacentProposition,
  getProposition,
  getSectionPropositions,
  isPropositionNumber,
  propositions,
} from "@/data/book";
import { countMatches, glossaryMap, termPattern } from "@/data/glossary";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { useReadingState } from "@/hooks/useReadingState";

type Reading = ReturnType<typeof useReadingState>;

const glossaryFrontMatter = {
  title: "Key terms",
  subtitle: "Wittgenstein’s vocabulary across the German and both translations",
  html: "",
};

export default function Reader({ reading }: { reading: Reading }) {
  const { state, update, toggleBookmark } = reading;
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const wide = useMediaQuery("(min-width: 1024px)");
  const [contentsOpen, setContentsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [citeNumber, setCiteNumber] = useState<string | null>(null);
  const initialRoute = useRef(true);
  const previousRouteSection = useRef<number | null>(null);
  const layoutAdjusting = useRef(false);
  const layoutState = useRef<{ parallel: boolean; version: string; fontSize: number } | null>(null);

  const frontMatterSlug = location.pathname.startsWith("/frontmatter/") ? params.slug : undefined;
  const isGlossary = location.pathname === "/glossary";
  const frontMatter = isGlossary
    ? glossaryFrontMatter
    : frontMatterSlug
      ? book.frontMatter[frontMatterSlug]
      : undefined;
  const activeTerm = state.term ? glossaryMap.get(state.term) : undefined;
  const termOccurrences = useMemo(
    () =>
      activeTerm
        ? propositions
            .filter((item) => countMatches(item.text.german, termPattern(activeTerm, "german")) > 0)
            .map((item) => item.number)
        : [],
    [activeTerm],
  );
  const requestedNumber = isPropositionNumber(params.number)
    ? params.number
    : isPropositionNumber(params.section)
      ? params.section
      : state.lastProposition;
  const activeProposition = getProposition(requestedNumber);
  const section = frontMatter ? 0 : activeProposition.section;
  const [currentNumber, setCurrentNumber] = useState(activeProposition.number);
  const currentRef = useRef(currentNumber);
  const sectionPropositions = useMemo(
    () => (frontMatter ? [] : getSectionPropositions(activeProposition.section)),
    [frontMatter, activeProposition.section],
  );
  const parallel = Boolean(state.parallel && wide && !frontMatter);
  const versions = parallel
    ? book.meta.versions
    : book.meta.versions.filter((version) => version.id === state.version);

  useEffect(() => {
    if (location.pathname === "/" && isPropositionNumber(state.lastProposition)) {
      navigate(`/p/${state.lastProposition}`, { replace: true });
    }
  }, [location.pathname, state.lastProposition, navigate]);

  const paragraph = new URLSearchParams(location.search).get("p");
  useEffect(() => {
    if (!frontMatterSlug && !isGlossary) return;
    const termId = new URLSearchParams(location.search).get("term");
    const frame = requestAnimationFrame(() => {
      const target = paragraph
        ? document.querySelector<HTMLElement>(`.frontmatter-document [data-para="${CSS.escape(paragraph)}"]`)
        : termId
          ? document.getElementById(`term-${termId}`)
          : null;
      if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
      else window.scrollTo({ top: 0, behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [frontMatterSlug, isGlossary, paragraph, location.search]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    document.documentElement.style.colorScheme = state.theme;
  }, [state.theme]);

  useEffect(() => {
    document.title = frontMatter
      ? `${frontMatter.title} — Tractatus Logico-Philosophicus`
      : `${activeProposition.number} — Tractatus Logico-Philosophicus`;
  }, [frontMatter, activeProposition.number]);

  useEffect(() => {
    if (frontMatter) return;
    currentRef.current = activeProposition.number;
    const stateTimeout = window.setTimeout(() => {
      setCurrentNumber(activeProposition.number);
    }, 0);
    update({ lastProposition: activeProposition.number }, false);
    const isInitialRoute = initialRoute.current;
    const sameSection = previousRouteSection.current === activeProposition.section;
    previousRouteSection.current = activeProposition.section;
    const behavior = !isInitialRoute && sameSection && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "smooth"
      : "auto";
    initialRoute.current = false;
    if (isInitialRoute && activeProposition.number === "1") {
      layoutAdjusting.current = false;
      return () => window.clearTimeout(stateTimeout);
    }
    layoutAdjusting.current = true;
    let cancelled = false;
    let frame = 0;
    let release = 0;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        document.getElementById(`proposition-${activeProposition.number}`)?.scrollIntoView({
          behavior,
          block: "start",
        });
        release = window.setTimeout(() => {
          layoutAdjusting.current = false;
        }, behavior === "smooth" ? 900 : 100);
      });
    });
    return () => {
      cancelled = true;
      window.clearTimeout(stateTimeout);
      cancelAnimationFrame(frame);
      window.clearTimeout(release);
    };
  }, [activeProposition.number, activeProposition.section, frontMatter, update]);

  useEffect(() => {
    const previousLayout = layoutState.current;
    layoutState.current = { parallel, version: state.version, fontSize: state.fontSize };
    if (!previousLayout || frontMatter) return;
    const changed =
      previousLayout.parallel !== parallel ||
      previousLayout.version !== state.version ||
      previousLayout.fontSize !== state.fontSize;
    if (!changed) return;
    const anchor = currentRef.current;
    layoutAdjusting.current = true;
    let secondFrame = 0;
    let release = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        document.getElementById(`proposition-${anchor}`)?.scrollIntoView({
          behavior: "auto",
          block: "start",
        });
        release = window.setTimeout(() => {
          layoutAdjusting.current = false;
        }, 100);
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      window.clearTimeout(release);
    };
  }, [parallel, state.version, state.fontSize, frontMatter]);

  // Keep the current number in step with what is on screen. A scroll listener is
  // used instead of an IntersectionObserver so the number also updates when the
  // last, short propositions of a section can never reach the top of the window.
  useEffect(() => {
    if (frontMatter) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (layoutAdjusting.current) return;
      const elements = Array.from(document.querySelectorAll<HTMLElement>(".proposition"));
      if (elements.length === 0) return;
      const header = document.querySelector<HTMLElement>(".reader-header")?.offsetHeight ?? 72;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = elements[0];
      if (atBottom) {
        active = elements[elements.length - 1];
      } else {
        const line = header + (window.innerHeight - header) * 0.3;
        for (const element of elements) {
          if (element.getBoundingClientRect().top <= line) active = element;
          else break;
        }
      }
      const number = active.dataset.number;
      if (!number || number === currentRef.current) return;
      currentRef.current = number;
      setCurrentNumber(number);
      update({ lastProposition: number }, false);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    // Any reader input ends an automatic scroll, so tracking resumes at once.
    const resume = () => {
      layoutAdjusting.current = false;
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", resume, { passive: true });
    window.addEventListener("touchstart", resume, { passive: true });
    window.addEventListener("keydown", resume);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", resume);
      window.removeEventListener("touchstart", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [section, frontMatter, update]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const copyLink = useCallback(async (number: string) => {
    const url = `${window.location.href.split("#")[0]}#/p/${number}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast(`Link to ${number} copied`);
    } catch {
      setToast("Copy unavailable. Use the proposition’s address in your browser.");
    }
  }, []);

  const openFootnote = useCallback((id: string) => setNoteId(id), []);
  const handleSourceClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    const link = target.closest<HTMLAnchorElement>("a[data-footnote]");
    if (!link) return;
    event.preventDefault();
    setNoteId(link.dataset.footnote ?? null);
  };

  const previous = getAdjacentProposition(currentNumber, -1);
  const next = getAdjacentProposition(currentNumber, 1);
  const isFinalChamber = section === 7;
  const nearSilence = currentNumber === "6.54" || isFinalChamber;

  return (
    <div
      className={`reader-shell${nearSilence ? " near-silence" : ""}`}
      data-section={section}
      style={{ "--text-scale": state.fontSize } as CSSProperties}
    >
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("main-content");
          main?.focus();
          main?.scrollIntoView({ block: "start" });
        }}
      >
        Skip to the text
      </a>
      <ReaderHeader
        state={state}
        wide={wide}
        onContents={() => setContentsOpen(true)}
        onSettings={() => setSettingsOpen(true)}
        onParallel={() => update({ parallel: !state.parallel })}
        onTheme={() => update({ theme: state.theme === "light" ? "dark" : "light" })}
      />
      {!frontMatter && <ChapterRail section={section} />}

      {!frontMatter && !parallel && (
        <div className="version-strip" aria-label="Text version">
          {book.meta.versions.map((version) => (
            <button
              key={version.id}
              type="button"
              onClick={() => update({ version: version.id })}
              aria-pressed={state.version === version.id}
            >
              <span className="version-full">{version.label}</span>
              <span className="version-short">{version.short}</span>
            </button>
          ))}
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className={frontMatter ? "frontmatter-main" : `reader-main${parallel ? " parallel-main" : ""}`}
        onClick={handleSourceClick}
      >
        {frontMatter ? (
          <article className="frontmatter-document">
            <header className="frontmatter-heading">
              <a className="quiet-link" href={`#/p/${state.lastProposition}`}>Back to the text</a>
              <h1>{frontMatter.title}</h1>
              {frontMatter.subtitle && <p>{frontMatter.subtitle}</p>}
            </header>
            {isGlossary ? (
              <GlossaryPage
                activeTerm={state.term}
                onHighlight={(term) => {
                  const first = propositions.find(
                    (item) => countMatches(item.text.german, termPattern(term, "german")) > 0,
                  );
                  update({ term: term.id });
                  navigate(`/p/${first?.number ?? state.lastProposition}`);
                }}
                onClear={() => update({ term: null })}
              />
            ) : (
              <div className="source-content" dangerouslySetInnerHTML={{ __html: frontMatter.html }} />
            )}
          </article>
        ) : (
          <>
            {section === 1 ? (
              <header className="title-page">
                <h1>
                  <span>Tractatus</span>
                  <span>Logico-Philosophicus</span>
                </h1>
                <p className="author-line">{book.meta.author}</p>
                <p className="edition-line">
                  The German original of 1921 with the translations by C. K. Ogden (1922) and by
                  D. F. Pears and B. F. McGuinness (1961), in the side-by-side edition prepared by{" "}
                  {book.meta.editor}.
                </p>
              </header>
            ) : (
              <h1 className="sr-only">Proposition {section} and its comments</h1>
            )}
            {parallel && (
              <div className="parallel-labels" aria-label="Parallel text versions">
                {versions.map((version) => (
                  <div key={version.id} lang={version.language}>
                    <span>{version.label}</span>
                    <small>{version.credit}</small>
                  </div>
                ))}
              </div>
            )}
            <div className={`proposition-list${parallel ? " is-parallel" : ""}`}>
              {sectionPropositions.map((proposition) => (
                <PropositionView
                  key={proposition.number}
                  proposition={proposition}
                  activeVersion={state.version}
                  versions={versions}
                  current={currentNumber === proposition.number}
                  bookmarked={state.bookmarks.includes(proposition.number)}
                  onBookmark={toggleBookmark}
                  onCopy={copyLink}
                  onCite={setCiteNumber}
                  term={activeTerm}
                  onFootnote={openFootnote}
                />
              ))}
            </div>
            {isFinalChamber && (
              <div className="silence-coda">
                <div className="silence-field" aria-hidden="true" />
                <a href="#/p/1">Return to the beginning</a>
              </div>
            )}
          </>
        )}
      </main>

      {!frontMatter && !isFinalChamber && (
        <nav className="proposition-pagination" aria-label="Previous and next propositions">
          {previous ? (
            <a href={`#/p/${previous.number}`} rel="prev" aria-label={`Previous proposition ${previous.number}`}>
              <ChevronLeft aria-hidden="true" size={17} strokeWidth={1.4} />
              <span><small>Previous</small>{previous.number}</span>
            </a>
          ) : <span />}
          <span className="pagination-current" aria-hidden="true">{currentNumber}</span>
          {next ? (
            <a href={`#/p/${next.number}`} rel="next" aria-label={`Next proposition ${next.number}`}>
              <span><small>Next</small>{next.number}</span>
              <ChevronRight aria-hidden="true" size={17} strokeWidth={1.4} />
            </a>
          ) : <span />}
        </nav>
      )}

      <ContentsDrawer
        open={contentsOpen}
        onOpenChange={setContentsOpen}
        currentNumber={currentNumber}
        state={state}
      />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        state={state}
        parallelAvailable={wide}
        onUpdate={update}
      />
      {activeTerm && !frontMatter && (
        <TermBar
          term={activeTerm}
          occurrences={termOccurrences}
          currentNumber={currentNumber}
          version={state.version}
          parallel={parallel}
          onClose={() => update({ term: null })}
        />
      )}
      <FootnoteDialog noteId={noteId} onClose={() => setNoteId(null)} />
      <CiteDialog number={citeNumber} initialVersion={state.version} onClose={() => setCiteNumber(null)} />
      {toast && <div className="reader-toast" role="status">{toast}</div>}
    </div>
  );
}
