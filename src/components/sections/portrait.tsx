"use client";

import { useState } from "react";
import { Code2, Cpu, Layers } from "lucide-react";
import { config } from "@/data/config";

/** Replace public/assets/me.jpg with a personal photo. The initials are a safe fallback. */
export default function Portrait() {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="hero-portrait relative mx-auto flex w-full min-w-0 max-w-[510px] flex-col items-center justify-center px-3 py-8 sm:px-8">
      <div className="portrait-stage">
        <div className="portrait-ambient" aria-hidden="true" />
        <div className="portrait-ring portrait-ring-outer" aria-hidden="true" />
        <div className="portrait-ring portrait-ring-inner" aria-hidden="true" />
        <div className="portrait-dot" aria-hidden="true" />
        <div className="portrait-frame">
          {failed ? (
            <div className="portrait-initials" aria-label={config.author}>
              HM
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.portrait}
              alt={`${config.author} — profile portrait`}
              width={640}
              height={640}
              fetchPriority="high"
              className="portrait-image"
              style={{ objectPosition: config.portraitPosition }}
              onError={() => setFailed(true)}
            />
          )}
          <div className="portrait-shine" aria-hidden="true" />
        </div>
        <div className="portrait-chip portrait-chip-one">
          <Code2 className="size-4 text-teal-400" />
          <span>Full-stack</span>
        </div>
        <div className="portrait-chip portrait-chip-two">
          <Cpu className="size-4 text-violet-400" />
          <span>AI Developer</span>
        </div>
        <div className="portrait-chip portrait-chip-three">
          <Layers className="size-4 text-sky-400" />
          <span>Software Developer</span>
        </div>
      </div>
      <figcaption className="mt-3 text-center">
        <p className="font-display text-lg font-semibold">{config.author}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Developer · Building business software
        </p>
      </figcaption>
    </figure>
  );
}
