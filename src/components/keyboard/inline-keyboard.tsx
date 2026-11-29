"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { Box, Keyboard, Volume2, VolumeX } from "lucide-react";
import { SKILLS, type Skill } from "@/data/constants";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { createKeyInput, isTypingTarget } from "./input";
import { useKeyboardSounds } from "./use-keyboard-sounds";
import { useKeyboardCounts } from "./use-keyboard-counts";
import type { InlineModelProps } from "./inline-model";
import type { KeyboardKey } from "./scene";

const InlineModel = dynamic(() => import("./inline-model"), { ssr: false, loading: () => <p role="status" className="py-8 text-center text-sm text-muted-foreground">Loading 3D preview…</p> });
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

/** A real button for every skill. No canvas status can hide this board. */
export default function InlineKeyboard() {
  const section = useRef<HTMLDivElement>(null);
  const input = useMemo(() => createKeyInput(keys, 9), []);
  const [selected, setSelected] = useState<Skill | null>(null);
  const [pressed, setPressed] = useState<string[]>([]);
  const [sound, setSound] = useState(true);
  const soundRef = useRef(true);
  const playSound = useKeyboardSounds();
  const { total, available, recordPress } = useKeyboardCounts();
  const [showModel, setShowModel] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);
  const { disable3D, ready } = usePerfProfile();
  const select = useCallback((name: string) => { const skill = byName.get(name); if (skill) setSelected(skill); }, []);
  const press = useCallback((source: string, name: string) => { input.press(source, name); }, [input]);
  const release = useCallback((source: string) => { input.release(source); }, [input]);
  const fail = useCallback(() => { setModelFailed(true); setShowModel(false); input.releaseAll(); }, [input]);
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
  const modelProps: InlineModelProps = { pressedNames: pressed, onSelect: select, onPress: press, onRelease: release, onFailure: fail };
  const modelOpen = showModel && ready && !disable3D;
  return (
    <div ref={section} className="mx-auto w-full max-w-[1240px] min-w-0 pointer-events-auto">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Keyboard className="size-5" aria-hidden="true"/><span>{skills.length} interactive keys · {available ? `${total.toLocaleString("en-US")} shared presses` : "hover, tap or type"}</span></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={toggleSound} aria-pressed={sound} className="keyboard-control">{sound ? <Volume2 className="size-4"/> : <VolumeX className="size-4"/>} Sound {sound ? "on" : "off"}</button>
          <button type="button" disabled={!ready || disable3D} onClick={() => { setModelFailed(false); if (modelOpen) input.releaseAll(); setShowModel(!modelOpen); }} aria-expanded={modelOpen} className="keyboard-control"><Box className="size-4"/> {modelOpen ? "Close 3D preview" : "Original 3D preview"}</button>
        </div>
      </div>
      {ready && disable3D && <p className="mb-3 text-xs text-muted-foreground">WebGL preview is disabled by motion or data-saving preferences. All keys below still work.</p>}
      {modelFailed && <p role="status" className="mb-4 rounded-xl border border-border p-3 text-sm text-muted-foreground">The optional 3D preview could not load. The interactive keyboard below remains available. You can retry the preview.</p>}
      {modelOpen && <div className="mb-6"><ModelBoundary onFailure={fail}><InlineModel {...modelProps}/></ModelBoundary><p className="mt-2 text-center text-xs text-muted-foreground">Original model · the full keyboard remains available below.</p></div>}
      <div className="skill-keyboard-shell">
        <div className="skill-keyboard-top"><span>HM / SKILLBOARD</span><span className="skill-keyboard-led"/><span>{skills.length} KEYS</span></div>
        <div className="skill-keyboard-grid" aria-label="Interactive skill keyboard">
          {skills.map((skill, index) => (
            <button key={skill.name} type="button" title={`${skill.label}${skill.shortcut ? ` · ${shortcutLabel(skill.shortcut)}` : ""}`} aria-label={`${skill.label}${skill.shortcut ? `, shortcut ${shortcutLabel(skill.shortcut)}` : ""}`} aria-pressed={pressed.includes(skill.name)} data-selected={selected?.name === skill.name} className="skill-key" style={{ "--key-accent": skill.keyboardColor ?? skill.color, "--key-index": index } as CSSProperties}
              onPointerEnter={() => select(skill.name)} onFocus={() => select(skill.name)}
              onPointerDown={event => { if (event.button !== 0) return; try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Optional capture. */ } press(`pointer:${event.pointerId}`, skill.name); }}
              onPointerUp={event => release(`pointer:${event.pointerId}`)} onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) release(`pointer:${event.pointerId}`); }} onPointerCancel={event => release(`pointer:${event.pointerId}`)} onLostPointerCapture={event => release(`pointer:${event.pointerId}`)}
              onClick={event => { select(skill.name); if (event.detail === 0) { press(`accessible:${skill.name}`, skill.name); release(`accessible:${skill.name}`); } }}>
              <span className="skill-key-shortcut">{shortcutLabel(skill.shortcut)}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={skill.keyboardIcon ?? skill.icon} alt="" width={64} height={64} draggable={false} className="skill-key-icon" />
              <span className="skill-key-label">{skill.label}</span>
            </button>
          ))}
        </div>
        <div className="skill-keyboard-bottom" aria-hidden="true"><span/><span>BUILD • LEARN • SHIP</span><span/></div>
      </div>
      <div className="skill-key-detail" aria-live="polite">
        {selected ? <><img src={selected.keyboardIcon ?? selected.icon} alt="" width={58} height={58} className="size-12 shrink-0 object-contain sm:size-14"/><div className="min-w-0"><p className="font-semibold leading-snug [overflow-wrap:anywhere]">{selected.label}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{selected.shortDescription}</p><p className="mt-1 text-xs text-muted-foreground">{selected.source === "resume" ? "Résumé skill" : "Additional technology"} · {shortcutLabel(selected.shortcut)}</p></div></> : <><Keyboard className="size-10 shrink-0 text-muted-foreground"/><div><p className="font-semibold">Explore my skills</p><p className="mt-1 text-sm text-muted-foreground">Hover, tap or use a physical key to discover each technology.</p></div></>}
      </div>
    </div>
  );
}
