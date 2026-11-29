"use client";

import { useContext } from "react";
import { Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameContext } from "@/contexts/game-context";
import { cn } from "@/lib/utils";

export const GameTrigger = ({ className }: { className?: string }) => {
  const { open } = useContext(GameContext);
  return (
    <Button
      variant="ghost"
      onClick={open}
      aria-label="Play Zombie Survival"
      title="Play Zombie Survival"
      data-no-custom-cursor="true"
      className={cn(
        "relative h-9 w-9 p-0 md:w-auto md:px-3 md:gap-2 shadow-lg transition-all duration-300",
        "bg-background/20 hover:bg-background/80 backdrop-blur-sm border-2 border-white/30 rounded-lg",
        className
      )}
    >
      <Gamepad2 className="size-5 shrink-0" />
      <span className="hidden md:inline">Play Game</span>

    </Button>
  );
};
