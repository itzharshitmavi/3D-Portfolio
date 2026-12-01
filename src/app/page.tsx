"use client";

import React, { useState } from "react";
import AnimatedBackground from "@/components/animated-background";
import { useSceneStatus } from "@/lib/scene-health";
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
  const [bank, setBank] = useState(0);
  const sceneReady = useSceneStatus() === "ready";
  return (
    <SmoothScroll>
      <AnimatedBackground bank={bank} />
      <main className={"relative z-[1] w-full min-w-0 " + (sceneReady ? "canvas-overlay-mode" : "")}>
        <HeroSection />
        <SkillsSection bank={bank} onBankChange={setBank} />
        <div className="pointer-events-auto relative bg-background"><SkillDirectory /><AboutSection /><ExperienceSection /></div>
        <ProjectsSection />
        <div className="pointer-events-auto relative bg-background"><Credentials /><GameSection /></div>
        <ContactSection />
      </main>
    </SmoothScroll>
  );
}

export default MainPage;
