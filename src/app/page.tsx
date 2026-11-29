"use client";

import React from "react";
import SmoothScroll from "@/components/smooth-scroll";
import SkillsSection from "@/components/sections/skills";
import ExperienceSection from "@/components/sections/experience";
import ProjectsSection from "@/components/sections/projects";
import ContactSection from "@/components/sections/contact";
import AboutSection from "@/components/sections/about";
import SkillDirectory from "@/components/sections/skill-directory";
import Credentials from "@/components/sections/credentials";
import GameSection from "@/components/sections/game";
import HeroSection from "@/components/sections/hero";

function MainPage() {
  return (
    <SmoothScroll>
      <main className="relative w-full min-w-0">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <SkillDirectory />
        <ExperienceSection />
        <ProjectsSection />
        <Credentials />
        <GameSection />
        <ContactSection />
      </main>
    </SmoothScroll>
  );
}

export default MainPage;
