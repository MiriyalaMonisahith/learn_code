import { primer1 } from "@/curriculum/primers/primer1";
import { primer2 } from "@/curriculum/primers/primer2";
import { primer3 } from "@/curriculum/primers/primer3";
import { primer4 } from "@/curriculum/primers/primer4";
import { primer5 } from "@/curriculum/primers/primer5";
import { primer6 } from "@/curriculum/primers/primer6";
import type { LanguagePrimer } from "@/types/curriculum";

export const PRIMERS_BY_PROJECT: Record<number, LanguagePrimer> = {
  1: primer1,
  2: primer2,
  3: primer3,
  4: primer4,
  5: primer5,
  6: primer6,
};
