import core from "./book-core.json";
import section1 from "./book-section-1.json";
import section2 from "./book-section-2.json";
import section3 from "./book-section-3.json";
import section4 from "./book-section-4.json";
import section5 from "./book-section-5.json";
import section6 from "./book-section-6.json";
import section7 from "./book-section-7.json";
import type { Book, Proposition } from "@/types/book";

const rawBook = {
  ...core,
  propositions: [
    ...section1,
    ...section2,
    ...section3,
    ...section4,
    ...section5,
    ...section6,
    ...section7,
  ],
} as unknown as Book;

export const book = rawBook;
export const propositions = book.propositions;
export const propositionMap = new Map(
  propositions.map((proposition) => [proposition.number, proposition]),
);
export const propositionNumbers = new Set(propositions.map((item) => item.number));

export function isPropositionNumber(value: string | undefined): value is string {
  return Boolean(value && propositionNumbers.has(value));
}

export function getProposition(value: string): Proposition {
  return propositionMap.get(value) ?? propositions[0];
}

export function getSectionPropositions(section: number) {
  return propositions.filter((proposition) => proposition.section === section);
}

export function getAdjacentProposition(number: string, direction: -1 | 1) {
  const index = propositions.findIndex((item) => item.number === number);
  return propositions[index + direction] ?? null;
}
