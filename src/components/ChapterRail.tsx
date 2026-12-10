const chapters = [1, 2, 3, 4, 5, 6, 7];

// The seven principal propositions drawn as the rungs of Wittgenstein's ladder (6.54).
export function ChapterRail({ section }: { section: number }) {
  return (
    <nav className="chapter-rail" aria-label="Seven principal propositions">
      <ol>
        {chapters.map((chapter) => (
          <li key={chapter}>
            <a
              href={`#/p/${chapter}`}
              aria-label={`Proposition ${chapter}`}
              aria-current={section === chapter ? "location" : undefined}
              data-passed={chapter < section ? "true" : undefined}
            >
              <span className="rung" aria-hidden="true" />
              <span className="rung-number" aria-hidden="true">{chapter}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
