import {
  Briefcase,
  ChefHat,
  ConciergeBell,
  Headset,
  HardHat,
  HeartPulse,
  Landmark,
  Laptop,
  type LucideProps,
} from "lucide-react";
import type { Category } from "@/data/jobs";

const ICONS: Record<Category, typeof Briefcase> = {
  Tech: Laptop,
  Finance: Landmark,
  Culinary: ChefHat,
  Hospitality: ConciergeBell,
  Healthcare: HeartPulse,
  Administrative: Briefcase,
  Construction: HardHat,
  "Customer Service": Headset,
};

export function CategoryIcon({ category, ...props }: { category: Category } & LucideProps) {
  const Icon = ICONS[category];
  return <Icon aria-hidden {...props} />;
}
