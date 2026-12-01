"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { usePerfProfile } from "@/hooks/use-perf-profile";

interface SectionWrapperProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

const SectionWrapper = ({ id, className, children, ...props }: SectionWrapperProps) => {
  const { reducedMotion } = usePerfProfile();
  const containerRef = useRef<HTMLElement>(null);
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const element = containerRef.current;
    if (!element || reducedMotion || (id === "hero" || id === "skills") || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setArrived(true); observer.disconnect(); }
    }, { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, reducedMotion]);
  return (
    <section id={id} ref={containerRef} className={cn("relative min-w-0", className)} {...props}>
      <div className={cn("w-full min-w-0 h-full", arrived && !reducedMotion && "portfolio-section-arrived")}>
        {children}
      </div>
    </section>
  );
};
export default SectionWrapper;
