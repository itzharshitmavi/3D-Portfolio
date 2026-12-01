"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChibiScene,
  type ChibiSceneApi,
  type ScenePointerEvent,
  type RuntimeEvent,
} from "@chibi3d/runtime";
import { SKILLS } from "@/data/constants";
import { createKeyboardScene, resolveKeyboardAsset } from "./scene";

export type InlineModelProps = {
  pressedNames: readonly string[];
  onSelect: (name: string) => void;
  onPress: (source: string, name: string) => void;
  onRelease: (source: string) => void;
  onFailure: () => void;
  onReady: () => void;
};
const STYLE = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
} as const;
const DPR: [number, number] = [0.75, 1.25];

/** Original GLB keyboard, with a diagonal camera, product lighting and mechanical input. */
export default function InlineModel({
  pressedNames,
  onSelect,
  onPress,
  onRelease,
  onFailure,
  onReady,
}: InlineModelProps) {
  const api = useRef<ChibiSceneApi>(null);
  const [ready, setReady] = useState(false);
  const scene = useMemo(
    () =>
      createKeyboardScene(
        Object.values(SKILLS).map((skill) => ({
          ...skill,
          icon: skill.keyboardIcon ?? skill.icon,
        })),
        9,
      ),
    [],
  );
  const byId = useMemo(
    () => new Map(scene.keys.map((key) => [key.nodeId, key])),
    [scene],
  );
  const previous = useRef(new Set<string>());
  const pointers = useRef(new Set<string>());
  const onLoad = useCallback(() => {
    previous.current.clear();
    setReady(true);
    api.current?.setNodeVisible(scene.boardId, true);
    onReady();
  }, [scene, onReady]);
  const onError = useCallback(
    (error: Error) => {
      console.warn("3D keyboard preview unavailable", error);
      onFailure();
    },
    [onFailure],
  );
  const onEvent = useCallback(
    (event: RuntimeEvent) => {
      if (event.type === "contextLost") onFailure();
    },
    [onFailure],
  );
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(onFailure, 25_000);
    return () => window.clearTimeout(timer);
  }, [ready, onFailure]);
  useEffect(() => {
    if (!ready) return;
    const next = new Set(pressedNames);
    for (const key of scene.keys) {
      if (next.has(key.skill.name) === previous.current.has(key.skill.name))
        continue;
      const down = next.has(key.skill.name);
      api.current?.transitionNodeTo(
        key.nodeId,
        down ? key.pressedStateId : "base",
        { duration: 0.1, ease: "easeInOut" },
      );
      api.current?.setMaterial(key.materialId, {
        emissive: scene.document.materials[key.materialId].color,
        emissiveIntensity: down ? 0.7 : 0,
      });
    }
    previous.current = next;
  }, [ready, pressedNames, scene]);
  useEffect(() => {
    const held = pointers.current;
    return () => {
      held.forEach(onRelease);
      held.clear();
    };
  }, [onRelease]);
  const onPointerEvent = useCallback(
    (event: ScenePointerEvent) => {
      const source = `model:${event.pointerId}`;
      const key = event.nodeId ? byId.get(event.nodeId) : undefined;
      if (event.type === "hoverEnter" && key) {
        onSelect(key.skill.name);
        if (event.pointerType === "mouse") {
          pointers.current.add("model:hover");
          onPress("model:hover", key.skill.name);
        }
      }
      if (event.type === "hoverExit") {
        pointers.current.delete("model:hover");
        onRelease("model:hover");
      }
      if (event.type === "pointerDown" && key) {
        pointers.current.add(source);
        onPress(source, key.skill.name);
      }
      if (event.type === "pointerUp" || event.type === "pointerCancel") {
        pointers.current.delete(source);
        onRelease(source);
      }
    },
    [byId, onPress, onRelease, onSelect],
  );
  return (
    <div
      className="relative isolate mx-auto aspect-[7/5] w-full max-w-[1160px] overflow-hidden"
      aria-label="Interactive original 3D skill keyboard"
    >
      <SceneCanvas
        document={scene.document}
        resolveAsset={resolveKeyboardAsset}
        api={api}
        style={STYLE}
        dpr={DPR}
        transparent
        orbit={false}
        orthographic={false}
        pointerTargets={scene.pointerTargets}
        onPointerEvent={onPointerEvent}
        onLoad={onLoad}
        onError={onError}
        onEvent={onEvent}
      />
      {!ready && (
        <div
          className="pointer-events-none absolute inset-0 grid place-items-center bg-background/80 text-sm text-muted-foreground"
          role="status"
        >
          Loading the original 3D keyboard…
        </div>
      )}
    </div>
  );
}
const SceneCanvas = memo(ChibiScene);
