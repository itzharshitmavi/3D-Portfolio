"use client";

import { useEffect, type CSSProperties } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";
import { BANK_LABELS, bankSkills } from "../keyboard/banks";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { cn } from "@/lib/utils";
import { useSceneStatus } from "@/lib/scene-health";

/**
 * Skills are visible HTML until the keyboard scene is ready, and remain
 * available to assistive technology while the 3D keyboard is displayed.
 * Reduced motion, unavailable WebGL and scene failures keep the grid visible.
 */
const SkillsSection = ({ bank, onBankChange }: { bank: number; onBankChange: (bank: number) => void }) => {
  const { disable3D, ready } = usePerfProfile();
  const sceneStatus = useSceneStatus();
  const showGrid = !ready || disable3D || sceneStatus !== "ready";
  const loading = ready && !disable3D && (sceneStatus === "idle" || sceneStatus === "loading");

  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [showGrid, bank]);

  return (
    <SectionWrapper
      id="skills"
      className={showGrid && !loading
        ? "flex w-full min-h-screen flex-col justify-center py-24"
        : "w-full h-[100svh] md:h-[150dvh] pointer-events-none"}
    >
      <SectionHeader
        id="skills"
        title="Tech Stack"
        desc={showGrid ? "Tools I build with" : "(hint: press a key)"}
        className={showGrid && !loading ? "static mb-5" : "mb-0"}
      />
      <div className="pointer-events-auto sticky top-[155px] z-10 mx-auto mt-4 mb-5 flex w-fit max-w-[calc(100%-1.5rem)] flex-wrap justify-center gap-1.5 rounded-xl border border-border bg-background/95 p-2 text-xs shadow-sm" aria-label="Keyboard skill banks">
        {BANK_LABELS.map((label, i) => <button key={label} type="button" aria-pressed={i === bank} disabled={loading && i !== bank} onClick={() => onBankChange(i)} className={cn("rounded-lg px-2.5 py-2 transition-colors sm:px-4", i === bank ? "bg-primary text-primary-foreground" : "hover:bg-secondary", loading && i !== bank && "opacity-60")}>{label} · {bankSkills(i).length}</button>)}
      </div>
      {loading && <p role="status" className="mx-auto max-w-sm px-4 text-center text-sm text-muted-foreground">Loading the original 3D keyboard…</p>}
      <ul className={showGrid && !loading ? "mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5" : "sr-only"}>
        {bankSkills(bank).map((skill) => (
          <li
            key={skill.name}
            style={{ "--skill": skill.color } as CSSProperties}
            className={cn(
              // the section sits inside `.canvas-overlay-mode` (pointer-events
              // disabled so the 3D canvas can be clicked through); re-enable on
              // the whole card so hover isn't limited to the icon/label.
              "pointer-events-auto",
              "group relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl p-5",
              "border border-border/60 bg-secondary/20 backdrop-blur-sm",
              "transition-[transform,border-color,background-color,box-shadow] duration-300",
              "hover:-translate-y-1 hover:border-[var(--skill)] hover:bg-secondary/40",
              "hover:shadow-[0_10px_40px_-12px_var(--skill)]"
            )}
          >
            {/* per-skill colored glow */}
            <span
              aria-hidden
              style={{ background: "var(--skill)" }}
              className="pointer-events-none absolute -top-6 h-16 w-16 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-70"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={skill.icon}
              alt={skill.label}
              width={44}
              height={44}
              loading="lazy"
              className="relative size-9 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110 md:size-11"
            />
            <span className="relative text-center text-xs font-medium text-foreground/80 transition-colors group-hover:text-foreground md:text-sm">
              {skill.label}
            </span>
          </li>
        ))}
      </ul>
    </SectionWrapper>
  );
};

export default SkillsSection;
