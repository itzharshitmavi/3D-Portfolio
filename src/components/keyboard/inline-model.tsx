"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChibiScene, type ChibiSceneApi, type ScenePointerEvent, type RuntimeEvent } from "@chibi3d/runtime";
import { SKILLS } from "@/data/constants";
import { createKeyboardScene, resolveKeyboardAsset } from "./scene";

export type InlineModelProps = {
  pressedNames: readonly string[];
  onSelect: (name: string) => void;
  onPress: (source: string, name: string) => void;
  onRelease: (source: string) => void;
  onFailure: () => void;
};
const STYLE = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
const DPR: [number, number] = [0.75, 1.25];

/** Original keycap model, in its own bounded viewport instead of a fixed background. */
export default function InlineModel({ pressedNames, onSelect, onPress, onRelease, onFailure }: InlineModelProps) {
  const api = useRef<ChibiSceneApi>(null);
  const [ready, setReady] = useState(false);
  const scene = useMemo(() => createKeyboardScene(Object.values(SKILLS).map(skill => ({ ...skill, icon: skill.keyboardIcon ?? skill.icon })), 9, true), []);
  const byId = useMemo(() => new Map(scene.keys.map(key => [key.nodeId, key])), [scene]);
  const previous = useRef(new Set<string>());
  const pointers = useRef(new Set<string>());
  const onLoad = useCallback(() => {
    previous.current.clear();
    setReady(true);
    api.current?.setNodeVisible(scene.boardId, true);
  }, [scene]);
  const onError = useCallback((error: Error) => {
    console.warn("3D keyboard preview unavailable", error);
    onFailure();
  }, [onFailure]);
  const onEvent = useCallback((event: RuntimeEvent) => {
    if (event.type === "contextLost") onFailure();
  }, [onFailure]);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(onFailure, 25_000);
    return () => window.clearTimeout(timer);
  }, [ready, onFailure]);
  useEffect(() => {
    if (!ready) return;
    const next = new Set(pressedNames);
    for (const key of scene.keys) {
      if (next.has(key.skill.name) === previous.current.has(key.skill.name)) continue;
      const down = next.has(key.skill.name);
      api.current?.transitionNodeTo(key.nodeId, down ? key.pressedStateId : "base", { duration: 0.1, ease: "easeInOut" });
    }
    previous.current = next;
  }, [ready, pressedNames, scene]);
  useEffect(() => {
    const held = pointers.current;
    return () => { held.forEach(onRelease); held.clear(); };
  }, [onRelease]);
  const onPointerEvent = useCallback((event: ScenePointerEvent) => {
    const source = `model:${event.pointerId}`;
    const key = event.nodeId ? byId.get(event.nodeId) : undefined;
    if (event.type === "hoverEnter" && key) onSelect(key.skill.name);
    if (event.type === "pointerDown" && key) {
      pointers.current.add(source);
      onPress(source, key.skill.name);
    }
    if (event.type === "pointerUp" || event.type === "pointerCancel") {
      pointers.current.delete(source);
      onRelease(source);
    }
  }, [byId, onPress, onRelease, onSelect]);
  return (
    <div className="relative mx-auto aspect-[5/4] sm:aspect-[8/5] w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-background/70" aria-label="Original 3D keyboard model preview">
      <SceneCanvas document={scene.document} resolveAsset={resolveKeyboardAsset} api={api} style={STYLE} dpr={DPR} transparent orbit={false} pointerTargets={scene.pointerTargets} onPointerEvent={onPointerEvent} onLoad={onLoad} onError={onError} onEvent={onEvent} />
      {!ready && <div className="pointer-events-none absolute inset-0 grid place-items-center bg-background/80 text-sm text-muted-foreground" role="status">Loading the original 3D model… The keyboard below is ready to use.</div>}
    </div>
  );
}
const SceneCanvas = ChibiScene;
