"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Box, Keyboard, List, Volume2, VolumeX } from "lucide-react";
import { SKILLS, type Skill } from "@/data/constants";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { createKeyInput, isTypingTarget } from "./input";
import { useKeyboardSounds } from "./use-keyboard-sounds";
import { useKeyboardCounts } from "./use-keyboard-counts";
import type { InlineModelProps } from "./inline-model";
import type { KeyboardKey } from "./scene";

const InlineModel = dynamic(() => import("./inline-model"), { ssr: false, loading: () => <p role="status" className="py-8 text-center text-sm text-muted-foreground">Loading the original 3D keyboard…</p> });
const skills = Object.values(SKILLS);
const byName = new Map(skills.map(skill => [skill.name, skill]));
const keys: KeyboardKey[] = skills.map(skill => ({ skill, nodeId: skill.name, motionId: skill.name, materialId: skill.name, pressedStateId: "pressed", labelId: skill.name }));
const aliases: Record<string, string> = { Minus: "−", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backquote: "`", NumpadAdd: "Num +", NumpadSubtract: "Num −", NumpadMultiply: "Num ×", NumpadDivide: "Num ÷", NumpadDecimal: "Num ." };
function shortcutLabel(code?: string) { return code ? aliases[code] ?? code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ") : ""; }

class ModelBoundary extends React.Component<{ children: React.ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** The original 3D model is primary. A plain accessible skill list is the fallback. */
export default function InlineKeyboard() {
  const section = useRef<HTMLDivElement>(null);
  const input = useMemo(() => createKeyInput(keys, 9), []);
  const [selected, setSelected] = useState<Skill | null>(null);
  const [pressed, setPressed] = useState<string[]>([]);
  const [sound, setSound] = useState(true);
  const soundRef = useRef(true);
  const playSound = useKeyboardSounds();
  const { total, available, recordPress } = useKeyboardCounts();
  const [showList, setShowList] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const { disable3D, ready } = usePerfProfile();
  const select = useCallback((name: string) => { const skill = byName.get(name); if (skill) setSelected(skill); }, []);
  const press = useCallback((source: string, name: string) => { input.press(source, name); }, [input]);
  const release = useCallback((source: string) => { input.release(source); }, [input]);
  const fail = useCallback(() => { setModelFailed(true); setModelReady(false); input.releaseAll(); }, [input]);
  const onReady = useCallback(() => setModelReady(true), []);
  useEffect(() => input.subscribe((key, down) => {
    setPressed(previous => down ? [...previous.filter(name => name !== key.skill.name), key.skill.name] : previous.filter(name => name !== key.skill.name));
    if (down) { select(key.skill.name); recordPress(key.skill.name); }
    if (soundRef.current) playSound(down);
  }), [input, select, playSound, recordPress]);
  useEffect(() => {
    const visible = () => {
      const rect = section.current?.getBoundingClientRect();
      return Boolean(rect && rect.top < window.innerHeight && rect.bottom > 0);
    };
    const down = (event: KeyboardEvent) => {
      if (!visible() || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
      const key = input.shortcuts.get(event.code);
      if (key) input.press(`key:${event.code}`, key.nodeId);
      // Do not suppress browser or OS shortcuts (e.g. function keys).
    };
    const up = (event: KeyboardEvent) => input.release(`key:${event.code}`);
    const reset = () => input.releaseAll();
    const visibility = () => { if (document.hidden) reset(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", visibility);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", reset); document.removeEventListener("visibilitychange", visibility); reset(); };
  }, [input]);
  const toggleSound = () => { soundRef.current = !soundRef.current; setSound(soundRef.current); };
  const modelProps: InlineModelProps = { pressedNames: pressed, onSelect: select, onPress: press, onRelease: release, onFailure: fail, onReady };
  const modelOpen = ready && !disable3D && !modelFailed && !showList;
  const listOpen = ready && (disable3D || modelFailed || showList);
  useEffect(() => {
    if (!modelOpen) { setModelReady(false); return; }
    if (modelReady) return;
    // Covers both dynamic import and asset loading failures.
    const timeout = window.setTimeout(fail, 30_000);
    return () => window.clearTimeout(timeout);
  }, [modelOpen, modelReady, fail]);
  const toggleView = () => {
    input.releaseAll();
    if (modelOpen) { setShowList(true); setModelReady(false); }
    else { setShowList(false); setModelFailed(false); setModelReady(false); }
  };
  return (
    <div ref={section} className="mx-auto w-full max-w-[1240px] min-w-0 pointer-events-auto">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Keyboard className="size-5" aria-hidden="true"/><span>{skills.length} interactive keys · {available ? `${total.toLocaleString("en-US")} shared presses` : "hover, tap or type"}</span></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={toggleSound} aria-pressed={sound} className="keyboard-control">{sound ? <Volume2 className="size-4"/> : <VolumeX className="size-4"/>} Sound {sound ? "on" : "off"}</button>
          <button type="button" disabled={!ready || disable3D} onClick={toggleView} aria-expanded={listOpen} className="keyboard-control">{modelOpen ? <List className="size-4"/> : <Box className="size-4"/>} {modelOpen ? "Skill list" : "Show 3D keyboard"}</button>
        </div>
      </div>
      {!ready && <div className="grid aspect-[7/5] place-items-center text-sm text-muted-foreground" role="status">Preparing the 3D keyboard…</div>}
      {modelOpen && <ModelBoundary onFailure={fail}><InlineModel {...modelProps}/></ModelBoundary>}
      {ready && disable3D && <p className="mb-3 text-sm text-muted-foreground">3D is disabled by reduced-motion or data-saving preferences. Explore the skills below.</p>}
      {modelFailed && <p role="status" className="mb-4 rounded-xl border border-border p-3 text-sm text-muted-foreground">The original 3D keyboard could not load. You can retry using Show 3D keyboard, or explore the skills below.</p>}
      {listOpen && <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="Accessible skill list">
        {skills.map(skill => (
          <button key={skill.name} type="button" title={`${skill.label} · ${shortcutLabel(skill.shortcut)}`} aria-label={`${skill.label}, shortcut ${shortcutLabel(skill.shortcut)}`} aria-pressed={pressed.includes(skill.name)} className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background/80 p-2 text-left text-xs hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" onFocus={() => select(skill.name)} onPointerEnter={() => select(skill.name)} onClick={() => { select(skill.name); press(`list:${skill.name}`, skill.name); release(`list:${skill.name}`); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={skill.keyboardIcon ?? skill.icon} alt="" width={32} height={32} className="size-8 shrink-0 object-contain" />
            <span className="min-w-0 break-words">{skill.label}</span>
          </button>
        ))}
      </div>}
      <div className="skill-key-detail" aria-live="polite">
        {selected ? <><img src={selected.keyboardIcon ?? selected.icon} alt="" width={58} height={58} className="size-12 shrink-0 object-contain sm:size-14"/><div className="min-w-0"><p className="font-semibold leading-snug [overflow-wrap:anywhere]">{selected.label}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{selected.shortDescription}</p><p className="mt-1 text-xs text-muted-foreground">{selected.source === "resume" ? "Résumé skill" : "Additional technology"} · {shortcutLabel(selected.shortcut)}</p></div></> : <><Keyboard className="size-10 shrink-0 text-muted-foreground"/><div><p className="font-semibold">Explore my skills</p><p className="mt-1 text-sm text-muted-foreground">Hover, tap or use a physical key to discover each technology.</p></div></>}
      </div>
    </div>
  );
}
