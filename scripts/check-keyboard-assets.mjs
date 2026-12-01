import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Detect missing public assets before Next.js starts serving broken textures.
const root = fileURLToPath(new URL('../', import.meta.url));
const data = readFileSync(path.join(root, 'src/data/constants.ts'), 'utf8');
const icons = [...new Set(data.match(/\/assets\/keyboard\/(?:icons|logos)\/[\w-]+\.(?:png|svg)/g) ?? [])];
const models = ['/assets/keyboard/keycaps.glb', '/assets/keyboard/bongo-frames.glb'];
const missing = [];
for (const url of [...icons, ...models]) {
  const file = path.join(root, 'public', url.slice(1));
  if (!existsSync(file)) { missing.push(`${url} (missing)`); continue; }
  const bytes = readFileSync(file);
  if (url.endsWith('.png') && (bytes.length < 33 || bytes.subarray(0,8).toString('hex') !== '89504e470d0a1a0a')) missing.push(`${url} (not PNG)`);
  if (url.endsWith('.svg') && !/<svg\b/i.test(bytes.toString('utf8'))) missing.push(`${url} (not SVG)`);
  if (url.endsWith('.glb') && (bytes.length < 12 || bytes.subarray(0,4).toString('ascii') !== 'glTF' || bytes.readUInt32LE(8) !== bytes.length)) missing.push(`${url} (invalid GLB)`);
}
const skillNames = [...new Set([...data.matchAll(/\bname:\s*"([\w-]+)"/g)].map(match => match[1]))];
const originalNames = ['js','ts','react','nextjs','vue','expo','tailwind','nodejs','express','bun','postgres','mongodb','linux','git','vim','docker','nginx','claude','cloudflare','gcp','aws','homeassistant','proxmox','steam'];
for (const name of skillNames) if (!icons.includes(`/assets/keyboard/icons/${name}.png`)) missing.push(`Skill ${name} has no local PNG artwork reference.`);
for (const name of originalNames) if (!icons.includes(`/assets/keyboard/logos/${name}.svg`)) missing.push(`Original keyboard logo ${name}.svg is not referenced.`);
if (missing.length) {
  console.error('\nKeyboard asset check failed:\n' + missing.map(v => `  - ${v}`).join('\n') + '\nRestore the complete public/assets/keyboard folder from the full release.');
  process.exit(1);
}
console.log(`Keyboard assets OK: ${icons.length} artwork paths and ${models.length} original 3D models.`);
