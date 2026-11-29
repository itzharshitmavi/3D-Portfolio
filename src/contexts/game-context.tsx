"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SocketContext } from "./socketio";
import { SoloTransport } from "@/components/game/solo-transport";
import { ROOM_RE } from "@/components/game/protocol";
import { readRoomCode, roomUrl } from "@/components/game/room-url";

// three.js stays out of the main bundle until the game opens
const GameOverlay = dynamic(() => import("@/components/game/game-overlay"), { ssr: false, loading: () => <div role="status" className="fixed inset-0 z-[9999] grid place-items-center bg-background text-foreground">Loading Zombie Survival…</div> });

type GameContextType = {
  isOpen: boolean;
  open: () => void;
  openMultiplayer: () => void;
  multiplayerAvailable: boolean;
  close: () => void;
  playing: number; // players in game across all rooms
};

export const GameContext = createContext<GameContextType>({
  isOpen: false,
  open: () => {},
  openMultiplayer: () => {},
  multiplayerAvailable: false,
  close: () => {},
  playing: 0,
});

export const GameContextProvider = ({ children }: { children: ReactNode }) => {
  const { socket } = useContext(SocketContext);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"solo" | "online">("solo");
  const [solo] = useState(() => new SoloTransport());
  const [room, setRoom] = useState<string | null>(null);
  const [playing, setPlaying] = useState(0);

  useEffect(() => {
    const syncInvite = () => {
      const code = readRoomCode(window.location.href);
      setRoom(code);
      if (code !== null) setMode("online");
      setIsOpen(code !== null);
    };
    syncInvite();
    window.addEventListener("popstate", syncInvite);
    return () => window.removeEventListener("popstate", syncInvite);
  }, []);

  const onRoomJoined = useCallback((code: string) => {
    if (!ROOM_RE.test(code)) return;
    const url = roomUrl(window.location.href, code);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("game:count", setPlaying);
    return () => {
      socket.off("game:count", setPlaying);
    };
  }, [socket]);

  const open = useCallback(() => { setMode("solo"); setRoom(null); setIsOpen(true); }, []);
  const openMultiplayer = useCallback(() => { setMode("online"); setRoom(null); setIsOpen(true); }, []);
  const close = useCallback(() => {
    setIsOpen(false);
    setRoom(null);
    const url = roomUrl(window.location.href, null);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const multiplayerAvailable = Boolean(process.env.NEXT_PUBLIC_WS_URL);
  const value = useMemo(() => ({ isOpen, open, openMultiplayer, multiplayerAvailable, close, playing }), [isOpen, open, openMultiplayer, multiplayerAvailable, close, playing]);
  const ignoreRoom = useCallback(() => {}, []);

  return (
    <GameContext.Provider value={value}>
      {children}
      {isOpen && mode === "solo" && <GameOverlay key="solo" socket={solo} room={null} local onRoomJoined={ignoreRoom} onClose={close} />}
      {isOpen && mode === "online" && (socket ? <GameOverlay key={room ?? "online"} socket={socket} room={room} onRoomJoined={onRoomJoined} onClose={close} /> : (
        <div role="dialog" aria-label="Multiplayer unavailable" className="fixed inset-0 z-[9999] grid place-items-center bg-black/80 p-4" data-lenis-prevent>
          <div className="w-full max-w-sm rounded-xl border border-border bg-background p-6 text-foreground">
            <h2 className="text-xl font-semibold">{multiplayerAvailable ? "Connecting to multiplayer" : "Multiplayer is not configured"}</h2>
            <p className="mt-3 text-sm text-muted-foreground">Online rooms require a compatible game server. You can still play solo right here.</p>
            <button type="button" onClick={open} className="mt-5 w-full rounded-md bg-primary px-4 py-3 text-primary-foreground">Play solo</button>
            <button type="button" onClick={close} className="mt-2 w-full rounded-md border border-border px-4 py-2">Close</button>
          </div>
        </div>
      ))}
    </GameContext.Provider>
  );
};
