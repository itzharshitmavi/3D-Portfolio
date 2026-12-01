import { SKILLS, type Skill } from "../../data/constants";

// Exact original 24-key order, with two additional banks of the same case size.
export const BANK_SIZE = 24;
export const BANK_LABELS = ["Original keyboard", "Development & AI", "Engineering & tools"] as const;
const skills = Object.values(SKILLS);
export const SKILL_BANKS: readonly (readonly Skill[])[] = [
  skills.slice(0, BANK_SIZE), skills.slice(BANK_SIZE, BANK_SIZE * 2), skills.slice(BANK_SIZE * 2),
];
export function bankSkills(bank: number): readonly Skill[] { return SKILL_BANKS[bank] ?? SKILL_BANKS[0]; }
