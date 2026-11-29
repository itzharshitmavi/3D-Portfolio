/** Minimal event transport consumed by the existing game client. Socket.IO and the
 * in-browser solo simulation both implement this boundary. */
export interface GameTransport {
  id?: string;
  connected: boolean;
  on(event: string, listener: (...args: any[]) => void): unknown;
  off(event: string, listener: (...args: any[]) => void): unknown;
  emit(event: string, ...args: any[]): unknown;
  timeout(ms: number): Pick<GameTransport, "emit">;
  volatile: Pick<GameTransport, "emit" | "timeout">;
  io: { engine: { transport: { writable: boolean } } };
}
