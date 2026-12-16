import type { Job } from "@/data/jobs";

/**
 * Forgiving keyword search for the job board.
 *
 * - Punctuation and spacing do not matter: "frontend", "front end" and
 *   "front-end" all find "Front-End Developer".
 * - Words match the start of a word or part of one: "dev" finds "Developer".
 * - Plurals and Canadian/US spellings match: "nurses", "center", "laborer".
 * - A few everyday aliases: "receptionist" finds front desk roles.
 * - One-letter typos are forgiven in longer words: "acountant".
 */

/** Everyday words people search for, mapped to words the listings use. */
const ALIASES: Record<string, string[]> = {
  receptionist: ["frontdesk"],
  reception: ["frontdesk"],
  chef: ["cook"],
  kitchen: ["cook"],
  rpn: ["practicalnurse"],
  admin: ["administrator", "administrative"],
  hr: ["payroll"],
  bookkeeper: ["accountant", "accounting"],
  construction: ["labourer", "site"],
  helpdesk: ["support"],
  laborer: ["labourer"],
  labor: ["labour"],
  center: ["centre"],
  programmer: ["developer", "engineer"],
  coder: ["developer"],
  wfh: ["remote"],
};

function tokenize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Every word in the listing, plus each pair joined, so "front end" also reads as "frontend". */
function searchTerms(job: Job) {
  const tokens = tokenize(
    [
      job.title,
      job.company,
      job.category,
      job.location,
      job.type,
      job.workplace,
      job.summary,
      ...job.requirements,
    ].join(" "),
  );
  const terms = new Set(tokens);
  for (let i = 0; i < tokens.length - 1; i++) terms.add(tokens[i] + tokens[i + 1]);
  return [...terms];
}

function withinOneEdit(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

function stem(word: string) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function termMatches(word: string, terms: string[]) {
  const forms = new Set([word, stem(word), ...(ALIASES[word] ?? []), ...(ALIASES[stem(word)] ?? [])]);
  for (const form of forms) {
    // Short words only match the start of a word, so "it" does not match "with".
    const hit = form.length < 4 ? (t: string) => t.startsWith(form) : (t: string) => t.includes(form);
    if (terms.some(hit)) return true;
  }
  // Typos: only for words long enough that one slip is clearly a slip.
  if (word.length >= 5) {
    const base = stem(word);
    return terms.some(
      (term) => withinOneEdit(base, term) || withinOneEdit(base, term.slice(0, base.length)),
    );
  }
  return false;
}

/** Split a query into words; "front-end dev" becomes ["frontend", "dev"] style pieces. */
export function queryWords(query: string) {
  // Hyphenated words are joined so "front-end" searches as "frontend".
  return tokenize(query.replace(/(\w)[-'’.](?=\w)/g, "$1"));
}

export function matchesQuery(job: Job, words: string[]) {
  if (!words.length) return true;
  const terms = searchTerms(job);
  return words.every((word) => termMatches(word, terms));
}
