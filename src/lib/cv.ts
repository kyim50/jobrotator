import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

export const cvSchema = z.object({
  name: z.string().trim().min(2, "Add your full name.").max(80),
  headline: text(100),
  email: z.union([z.literal(""), z.email().max(120)]),
  phone: text(30),
  location: text(80),
  summary: text(800),
  experience: z
    .array(z.object({ role: text(80), company: text(80), dates: text(40), details: text(600) }))
    .max(6),
  education: z.array(z.object({ qualification: text(100), school: text(100), year: text(20) })).max(4),
  skills: text(400),
});

export type CvData = z.infer<typeof cvSchema>;
export type CvExperience = CvData["experience"][number];
export type CvEducation = CvData["education"][number];

export const emptyExperience: CvExperience = { role: "", company: "", dates: "", details: "" };
export const emptyEducation: CvEducation = { qualification: "", school: "", year: "" };

export const emptyCv: CvData = {
  name: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  experience: [{ ...emptyExperience }],
  education: [{ ...emptyEducation }],
  skills: "",
};

export function skillList(skills: string) {
  return skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ---------- local storage, shared by the builder and the apply form ---------- */

const KEY = "jobrotator:cv";
const listeners = new Set<() => void>();

export function readCv(): CvData | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = cvSchema.partial().safeParse(JSON.parse(raw));
    return parsed.success ? { ...emptyCv, ...parsed.data } : null;
  } catch {
    return null;
  }
}

export function writeCv(cv: CvData | null) {
  try {
    if (cv) window.localStorage.setItem(KEY, JSON.stringify(cv));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage can be unavailable (private mode); the builder still works for this visit.
  }
  listeners.forEach((l) => l());
}

export function subscribeCv(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Snapshot for useSyncExternalStore: the raw string keeps comparisons stable. */
export function cvSnapshot() {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
