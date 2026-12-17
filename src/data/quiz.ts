import type { Category, JobType, Location } from "./jobs";

/**
 * Work style quiz. Each answer nudges scores toward categories, job types
 * and locations; the result is whichever scores highest.
 */

export type Weights = {
  categories?: Partial<Record<Category, number>>;
  types?: Partial<Record<JobType, number>>;
  locations?: Location[];
};

export type QuizIcon =
  | "monitor"
  | "users"
  | "hard-hat"
  | "heart"
  | "calculator"
  | "wrench"
  | "smile"
  | "sun"
  | "shuffle"
  | "calendar"
  | "briefcase"
  | "building"
  | "map"
  | "home"
  | "trending"
  | "wallet"
  | "zap"
  | "clock";

export type QuizOption = { label: string; hint: string; icon: QuizIcon; weights: Weights };
export type QuizQuestion = { id: string; question: string; options: QuizOption[] };

export const QUIZ: QuizQuestion[] = [
  {
    id: "setting",
    question: "Where do you do your best work?",
    options: [
      { label: "At a desk", hint: "Focused, organised, on a screen", icon: "monitor", weights: { categories: { Administrative: 2, Finance: 2, Tech: 2 } } },
      { label: "With people", hint: "Guests, customers, busy rooms", icon: "users", weights: { categories: { Hospitality: 3, Culinary: 2, "Customer Service": 3 } } },
      { label: "On site", hint: "Outdoors, hands on, active", icon: "hard-hat", weights: { categories: { Construction: 4 } } },
      { label: "Caring for others", hint: "Patients, clients, wellbeing", icon: "heart", weights: { categories: { Healthcare: 4 } } },
    ],
  },
  {
    id: "problems",
    question: "Which problems do you enjoy solving?",
    options: [
      { label: "Numbers and detail", hint: "Getting things exactly right", icon: "calculator", weights: { categories: { Finance: 3, Administrative: 2 } } },
      { label: "Building and fixing", hint: "Making things work", icon: "wrench", weights: { categories: { Tech: 3, Construction: 2, Culinary: 1 } } },
      { label: "Making someone's day", hint: "Service with a smile", icon: "smile", weights: { categories: { Hospitality: 2, "Customer Service": 2, Healthcare: 1 } } },
    ],
  },
  {
    id: "schedule",
    question: "What does your ideal schedule look like?",
    options: [
      { label: "Regular hours", hint: "Monday to Friday, steady", icon: "sun", weights: { types: { "Full-time": 3 } } },
      { label: "Shifts that change", hint: "Early, late, weekends", icon: "shuffle", weights: { types: { Rotational: 3, "Part-time": 1 } } },
      { label: "A few days a week", hint: "Room for life outside work", icon: "calendar", weights: { types: { "Part-time": 3 } } },
      { label: "Project by project", hint: "Clear start and end dates", icon: "briefcase", weights: { types: { Contract: 3 } } },
    ],
  },
  {
    id: "variety",
    question: "How much variety do you want?",
    options: [
      { label: "Same team, same place", hint: "Roots and routine", icon: "building", weights: { types: { "Full-time": 2 } } },
      { label: "New sites keep me sharp", hint: "Rotate between teams", icon: "shuffle", weights: { types: { Rotational: 3 } } },
      { label: "Short, focused stints", hint: "In, deliver, move on", icon: "zap", weights: { types: { Contract: 2 } } },
    ],
  },
  {
    id: "where",
    question: "Where would you like to work?",
    options: [
      { label: "Greater Toronto", hint: "Toronto and Mississauga", icon: "building", weights: { locations: ["Toronto", "Mississauga"] } },
      { label: "Ottawa", hint: "The capital region", icon: "map", weights: { locations: ["Ottawa"] } },
      { label: "Southwestern Ontario", hint: "Hamilton, London, Kitchener-Waterloo", icon: "map", weights: { locations: ["Hamilton", "London", "Kitchener-Waterloo"] } },
      { label: "From home", hint: "Remote roles", icon: "home", weights: { locations: ["Remote"] } },
    ],
  },
  {
    id: "priority",
    question: "What matters most right now?",
    options: [
      { label: "Steady pay", hint: "Predictable and secure", icon: "wallet", weights: { types: { "Full-time": 2 } } },
      { label: "Flexibility", hint: "Work around my life", icon: "clock", weights: { types: { "Part-time": 2, Rotational: 1 } } },
      { label: "Growing fast", hint: "New skills, new challenges", icon: "trending", weights: { types: { Rotational: 1, Contract: 1 }, categories: { Tech: 1 } } },
      { label: "Starting soon", hint: "Get to work quickly", icon: "zap", weights: { types: { Contract: 2, "Part-time": 1 } } },
    ],
  },
];

export const CATEGORY_BLURBS: Record<Category, string> = {
  Tech: "You like solving problems on a screen and seeing your work ship.",
  Finance: "You are precise, trusted with detail, and calm under deadlines.",
  Culinary: "You like a fast kitchen, good food and a team that moves together.",
  Hospitality: "You bring energy to busy rooms and make guests feel looked after.",
  Healthcare: "You are steady, caring and at your best when helping others.",
  Administrative: "You keep things organised so everyone else can do their best work.",
  Construction: "You like seeing real progress at the end of the day, on site and hands on.",
  "Customer Service": "You are patient, clear and good at turning a bad day around.",
};

export const TYPE_BLURBS: Record<JobType, string> = {
  "Full-time": "a steady full-time role",
  "Part-time": "part-time hours",
  Contract: "contract work",
  Rotational: "rotational work",
};
