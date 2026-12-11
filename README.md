# The Ladder and the Silence

A reading edition of Ludwig Wittgenstein’s *Tractatus Logico-Philosophicus*: all 526 propositions in the German original and the Ogden and Pears/McGuinness translations, one at a time or side by side.

## Features

- All 526 propositions aligned across German, Ogden, and Pears/McGuinness
- The seven principal propositions drawn as the rungs of a ladder for quick navigation
- Proposition numbers sized by their logical weight, following Wittgenstein’s own note on the decimals
- Searchable nested contents, bookmarks, and direct links to any proposition
- Side-by-side reading of all three versions on wide screens; a version switcher on phones
- Original formulas, truth tables, footnotes, and diagrams
- Text size, light and dark modes, reduced-motion support, and keyboard navigation
- Installable as an app, with the text, fonts and diagrams cached so repeat visits load quickly

## How it’s hosted

The site is fully static and is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. Bookmarks and settings are stored in the reader’s browser (`localStorage`); there is no server or database, so they don’t sync between devices.

## Development

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # outputs dist/
npm run preview
```

## Source and credits

The text, footnotes, and original diagrams come from the *Tractatus Logico-Philosophicus*, Side-by-Side-by-Side Edition, prepared by Kevin C. Klement, which presents the work as public domain. The edition credits C. K. Ogden (with F. P. Ramsey), D. F. Pears, and B. F. McGuinness for the English translations. Klement’s typesetting is licensed under [Creative Commons Attribution–ShareAlike 3.0 United States](https://creativecommons.org/licenses/by-sa/3.0/us/); the derived text in `src/data/` is shared under the same licence.

Literata and Jost are distributed through Fontsource under the SIL Open Font License. Interface icons are from Lucide (ISC License).
