"use client";

import React, { useContext, useEffect } from "react";
import dynamic from "next/dynamic";
import { GameContext } from "@/contexts/game-context";
import { usePreloader } from "./preloader";
import { usePerfProfile } from "@/hooks/use-perf-profile";
import { setSceneStatus, useSceneStatus } from "@/lib/scene-health";

const KeyboardScene = dynamic(() => import("./keyboard/keyboard-scene"), { ssr: false });

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    setSceneStatus("failed");
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function SceneSession({ maxDpr, bank }: { maxDpr: number; bank: number }) {
  const status = useSceneStatus();
  const { bypassLoading } = usePreloader();

  useEffect(() => {
    let context: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      const canvas = document.createElement("canvas");
      context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    } catch {
      // Browser policy or driver failures can throw instead of returning null.
    }
    if (!context) {
      setSceneStatus("failed");
      return () => setSceneStatus("idle");
    }
    context.getExtension("WEBGL_lose_context")?.loseContext();
    setSceneStatus("loading");
    return () => setSceneStatus("idle");
  }, []);

  useEffect(() => {
    if (status === "failed") bypassLoading();
  }, [status, bypassLoading]);

  // A ready scene must not be failed by its loading deadline.
  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => setSceneStatus("failed"), 60_000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  if (status === "idle" || status === "failed") return null;
  return (
    <SceneErrorBoundary>
      <KeyboardScene maxDpr={maxDpr} bank={bank} />
    </SceneErrorBoundary>
  );
}

const AnimatedBackground = ({ bank = 0 }: { bank?: number }) => {
  const { isOpen } = useContext(GameContext);
  const { disable3D, maxDpr, ready } = usePerfProfile();
  if (!ready || disable3D) return null;
  return <div className="pointer-events-none fixed inset-0 z-0" style={{ visibility: isOpen ? "hidden" : "visible" }}><SceneSession key={bank} maxDpr={maxDpr} bank={bank} /></div>;
};

export default AnimatedBackground;
