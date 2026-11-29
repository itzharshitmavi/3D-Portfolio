import { ARENA, BOOM_RADIUS, D_HEALTH, D_SHOTGUN, D_SMG, DROP_TTL, E_BOOM, E_PICKUP, PLAYER_HP, PLAYER_R, TICK_HZ, WEAPONS, ZOMBIES, Z_BOOMER, Z_BOSS, castRay, collide, type GameInput, type GamePhase, type PlayerSnap, type Snapshot } from "./protocol";
import type { GameTransport } from "./transport";

type Zombie = { id: number; type: number; x: number; z: number; r: number; hp: number; attack: number };
type Drop = { id: number; type: number; x: number; z: number; ttl: number };
const KEY = "portfolio-zombie-solo-best";
const DT = 1 / TICK_HZ;
const MAX_ACTIVE = 70;
const readBest = () => { try { return Math.max(0, Number(localStorage.getItem(KEY)) || 0); } catch { return 0; } };

/** Local authoritative simulation, using the original renderer's snapshot protocol.
 * No network, room sharing or globally ranked scores are involved. */
export class SoloTransport implements GameTransport {
  readonly id = "solo-player";
  connected = true;
  readonly io = { engine: { transport: { writable: true } } };
  get volatile() { return this; }
  timeout(_ms: number) { return this; }
  private listeners = new Map<string, Set<(...args: any[]) => void>>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private room = "solo";
  private phase: GamePhase = "lobby";
  private player = this.newPlayer();
  private wave = 0;
  private score = 0;
  private best = readBest();
  private next = 0;
  private remaining = 0;
  private spawnDelay = 0;
  private fireCd = 0;
  private fire = false;
  private lastInput = 0;
  private runId: string | null = null;
  private run = 0;
  private serial = 0;
  private zombies: Zombie[] = [];
  private drops: Drop[] = [];
  private events: number[] = [];
  private hits: NonNullable<Snapshot["hits"]> = [];
  constructor(private random = Math.random) {}
  private newPlayer(): PlayerSnap { return {id: this.id, name: "You", color: "#5eead4", x: 0, z: 0, a: 0, hp: PLAYER_HP, w: 0, ammo: -1, down: false, rev: 0, kills: 0, ready: true, connected: true}; }
  on(event: string, listener: (...args: any[]) => void) { const set = this.listeners.get(event) ?? new Set(); set.add(listener); this.listeners.set(event,set); return this; }
  off(event: string, listener: (...args: any[]) => void) { this.listeners.get(event)?.delete(listener); return this; }
  private publish(event: string, ...args: any[]) { for (const fn of [...(this.listeners.get(event) ?? [])]) fn(...args); }
  emit(event: string, ...args: any[]) {
    if (event === "game:ping") { args[0]?.(null); return this; }
    if (event === "game:join") {
      if (!this.timer) { this.reset(); this.timer = setInterval(() => this.tick(), 1000 / TICK_HZ); }
      this.publish("game:joined", { room: this.room }); this.snapshot();
    } else if (event === "game:leave") this.stop();
    else if (event === "game:start" && this.timer && this.phase === "lobby") {
      this.phase = "playing"; this.runId = `solo-${++this.run}`; this.beginWave(); this.snapshot();
    } else if (event === "game:lobby" && this.phase === "over") { this.reset(); this.snapshot(); }
    else if (event === "game:in") this.input(args[0]);
    return this;
  }
  private reset() {
    this.phase = "lobby"; this.player = this.newPlayer(); this.wave = 0; this.score = 0; this.next = 0; this.remaining = 0; this.spawnDelay = 0; this.fireCd = 0; this.fire = false; this.runId = null; this.zombies = []; this.drops = []; this.events = []; this.hits = [];
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.fire = false; }
  private input(input: GameInput) {
    if (!Array.isArray(input) || this.phase !== "playing" || input[5] !== this.runId || !input.slice(0,4).every(Number.isFinite)) return;
    const [x,z,a,fire,seq] = input;
    this.player.x = x; this.player.z = z; collide(this.player, PLAYER_R);
    this.player.a = a; this.player.inputSeq = seq; this.fire = !!fire; this.lastInput = Date.now();
  }
  private beginWave() {
    this.wave++; this.remaining = Math.min(120, 5 + this.wave * 3); this.spawnDelay = 0; this.next = 0;
    if (this.wave > 1) this.player.hp = Math.min(PLAYER_HP, this.player.hp + 12);
  }
  private spawn() {
    const boss = this.wave % 5 === 0 && this.remaining === Math.min(120, 5 + this.wave * 3);
    const r = this.random();
    const type = boss ? Z_BOSS : this.wave >= 4 && r < .12 ? Z_BOOMER : this.wave >= 3 && r < .30 ? 2 : this.wave >= 2 && r < .60 ? 1 : 0;
    const angle = this.random() * Math.PI * 2;
    const cfg = ZOMBIES[type];
    const zombie = { id: ++this.serial, type, x: Math.cos(angle) * (ARENA-2), z: Math.sin(angle) * (ARENA-2), r: cfg.r, hp: cfg.hp, attack: 0 };
    collide(zombie, zombie.r); this.zombies.push(zombie); this.remaining--;
  }
  private damage(z: Zombie, amount: number) {
    if (z.hp <= 0) return;
    z.hp -= amount; this.hits.push({x:z.x,z:z.z,type:z.type,damage:amount});
    if (z.hp > 0) return;
    this.score += ZOMBIES[z.type].score; this.player.kills++;
    if (this.player.kills % 6 === 0) this.drops.push({id:++this.serial,type:this.player.hp < 65 ? D_HEALTH : this.random() < .5 ? D_SHOTGUN : D_SMG,x:z.x,z:z.z,ttl:DROP_TTL});
  }
  private tick() {
    if (this.phase !== "playing") { this.snapshot(); return; }
    const p = this.player;
    this.fireCd -= DT*1000;
    if (this.fire && Date.now()-this.lastInput < 300 && this.fireCd <= 0) {
      const w = WEAPONS[p.w]; this.fireCd = w.cd;
      for (let i=0;i<w.pellets;i++) {
        const a=p.a+(this.random()-.5)*w.spread;
        const {hit}=castRay(p.x,p.z,a,w.range,this.zombies.filter(z=>z.hp>0));
        if (hit) this.damage(hit,w.dmg);
      }
      if (p.ammo > 0 && --p.ammo === 0) {p.w=0;p.ammo=-1;}
    }
    this.spawnDelay -= DT;
    if (this.remaining > 0 && this.spawnDelay <= 0 && this.zombies.length < MAX_ACTIVE) { this.spawn(); this.spawnDelay = Math.max(.25, .9-this.wave*.045); }
    for (const z of this.zombies) {
      if (z.hp <= 0) continue;
      const cfg = ZOMBIES[z.type]; const dx=p.x-z.x,dz=p.z-z.z,dist=Math.hypot(dx,dz);
      z.attack -= DT;
      if (z.type === Z_BOOMER && dist < 1.8) { z.hp=0; this.events.push(E_BOOM,z.x,z.z,0); if (dist<BOOM_RADIUS) p.hp-=25; continue; }
      if (dist > PLAYER_R+z.r+.2) {
        const step=Math.min(dist,cfg.speed*DT); const ox=z.x,oz=z.z,angle=Math.atan2(dz,dx);
        // Try short side steps when a solid prop blocks the direct path.
        let chosen = {x:ox,z:oz}; let progress = -Infinity;
        for (const offset of [0, .65, -.65, 1.3, -1.3]) {
          const candidate = {x:ox+Math.cos(angle+offset)*step,z:oz+Math.sin(angle+offset)*step}; collide(candidate,z.r);
          const moved = Math.hypot(candidate.x-ox,candidate.z-oz);
          const value = dist-Math.hypot(p.x-candidate.x,p.z-candidate.z)+moved*.35;
          if(value>progress) {chosen=candidate;progress=value;}
        }
        z.x=chosen.x;z.z=chosen.z;
      }
      else if (z.attack<=0) { p.hp-=cfg.dmg; z.attack=1; }
    }
    this.zombies=this.zombies.filter(z=>z.hp>0);
    this.drops=this.drops.filter(d=>{ d.ttl-=DT; if(d.ttl<=0)return false; if(Math.hypot(d.x-p.x,d.z-p.z)>1.2)return true; if(d.type===D_HEALTH)p.hp=Math.min(PLAYER_HP,p.hp+35); else {p.w=d.type===D_SHOTGUN?1:2;p.ammo=WEAPONS[p.w].ammo;} this.events.push(E_PICKUP,d.x,d.z,d.type);return false; });
    if (p.hp<=0) { p.hp=0;p.down=true;this.phase="over";this.fire=false;this.best=Math.max(this.best,this.wave);try{localStorage.setItem(KEY,String(this.best));}catch{} }
    else if (!this.remaining && !this.zombies.length) { if(this.next<=0)this.next=4;else {this.next-=DT;if(this.next<=0)this.beginWave();} }
    this.snapshot();
  }
  private snapshot() {
    const s: Snapshot = { room:this.room,hostId:this.id,runId:this.runId,phase:this.phase,wave:this.wave,left:this.remaining+this.zombies.length,next:Math.ceil(this.next),score:this.score,best:this.best,p:[{...this.player}],z:this.zombies.flatMap(z=>[z.id,z.type,z.x,z.z,z.hp/ZOMBIES[z.type].hp]),d:this.drops.flatMap(d=>[d.id,d.type,d.x,d.z]),s:[],e:this.events,hits:this.hits,dropTtl:Object.fromEntries(this.drops.map(d=>[d.id,d.ttl])) };
    this.events=[];this.hits=[];this.publish("game:snap",s);
  }
}
