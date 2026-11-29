"use client";
import { useContext } from "react";
import { Gamepad2, Zap, Users, Trophy } from "lucide-react";
import { GameContext } from "@/contexts/game-context";
import SectionWrapper from "../ui/section-wrapper";
import { Button } from "../ui/button";

export default function GameSection() {
  const { open, openMultiplayer, multiplayerAvailable } = useContext(GameContext);
  return <SectionWrapper id="game" className="scroll-mt-24 px-4 py-16 sm:px-8 sm:py-24">
    <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-border bg-card p-6 text-card-foreground sm:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-violet-500/10" />
      <div className="relative grid min-w-0 items-center gap-8 md:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"><Gamepad2 size={18}/> Interactive playground</span>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">Zombie Survival</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Take a break from the portfolio and explore the original 3D survival arena. Dodge enemies, collect upgrades and see how many waves you can survive.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={open} className="gap-2"><Gamepad2 size={19}/> Play solo</Button>
            {multiplayerAvailable && <Button variant="outline" onClick={openMultiplayer} className="gap-2"><Users size={18}/> Multiplayer</Button>}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Solo mode runs in your browser. No account or game server required. WebGL is required for the 3D renderer.</p>
        </div>
        <div className="grid min-w-0 gap-3 rounded-2xl border border-border bg-background/60 p-5">
          <div className="flex items-center gap-3"><Zap className="shrink-0 text-emerald-500" size={22}/><div><p className="font-semibold">Desktop controls</p><p className="text-sm text-muted-foreground">WASD / arrows · Mouse aim &amp; fire · Space dash</p></div></div>
          <div className="flex items-center gap-3"><Gamepad2 className="shrink-0 text-violet-500" size={22}/><div><p className="font-semibold">Touch controls</p><p className="text-sm text-muted-foreground">Drag to move · Auto aim · Tap Dash</p></div></div>
          <div className="flex items-center gap-3"><Trophy className="shrink-0 text-amber-500" size={22}/><div><p className="font-semibold">Personal best</p><p className="text-sm text-muted-foreground">Best solo wave saved on this device</p></div></div>
        </div>
      </div>
    </div>
  </SectionWrapper>;
}
