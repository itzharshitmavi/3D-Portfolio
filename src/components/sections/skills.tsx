"use client";

import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";
import InlineKeyboard from "../keyboard/inline-keyboard";

export default function SkillsSection() {
  return (
    <SectionWrapper id="skills" className="relative z-10 w-full min-w-0 px-3 py-20 sm:px-6 lg:py-28">
      <SectionHeader id="skills" title="Skill Keyboard" desc="My technology stack, one key at a time. Explore every skill in an interactive, full-width keyboard." className="static mb-8 sm:mb-12"/>
      <InlineKeyboard />
    </SectionWrapper>
  );
}
