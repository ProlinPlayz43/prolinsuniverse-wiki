// Single place the site reads its data from. Everything here is plain JSON committed to the repo,
// so the public build never needs the (private) mod source.
import versions from '../data/versions.json';
import mobsJson from '../data/generated/mobs.json';
import itemsJson from '../data/generated/items.json';
import blocksJson from '../data/generated/blocks.json';
import biomesJson from '../data/generated/biomes.json';
import recipesJson from '../data/generated/recipes.json';
import lootJson from '../data/generated/loot-sources.json';
import namesJson from '../data/generated/names.json';
import descriptionsJson from '../data/descriptions.json';

export const site = versions;
export const CURRENT = versions.current as string;

export const descriptions = descriptionsJson as { items: Record<string, string>; blocks: Record<string, string> };

export const mobs: any[] = mobsJson as any[];
export const items: any[] = itemsJson as any[];
export const blocks: any[] = blocksJson as any[];
export const biomes: any[] = biomesJson as any[];
export const recipes: any[] = recipesJson as any[];
export const lootSources: any[] = lootJson as any[];

const names = (namesJson as any).names as Record<string, string>;
const links = (namesJson as any).links as Record<string, string>;

/** Site-absolute URL that respects the `base` path from astro.config.mjs. */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export function href(path: string): string {
  const p = path.replace(/^\/+/, '');
  if (!p) return `${BASE}/`;
  return `${BASE}/${p.endsWith('/') || /\.[a-z0-9]+$/i.test(p) ? p : p + '/'}`;
}

export const prettify = (id: string) =>
  id
    .replace(/^#?[a-z0-9_.-]+:/, '')
    .split(/[_/]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');

export const mobById = (id: string) => mobs.find((m) => m.id === id);
export const mobHref = (id: string) => href(`${mobById(id)?.boss ? 'bosses' : 'mobs'}/${id}`);

/** Name + (when the thing has a page on this wiki) a link for any namespaced id such as "prolinsuniverse:ruby". */
export function ref(fullId: string): { id: string; name: string; href: string | null; mod: boolean } {
  const isTag = fullId.startsWith('#');
  const id = fullId.replace(/^#/, '');
  const mod = id.startsWith('prolinsuniverse:');
  const name = names[id] ?? prettify(id) + (isTag ? ' (any)' : '');
  const link = links[id];
  return { id, name, href: link ? href(link) : null, mod };
}

export const itemBySlugOrId = (id: string) => items.find((i) => i.id === id || i.slug === id);
export const recipeById = (id: string) => recipes.find((r) => r.id === id);
export const chestName = (id: string) => lootSources.find((l) => l.id === id)?.name ?? prettify(id);

export const fmt = (n: number | null | undefined, digits = 2) =>
  n === null || n === undefined ? '—' : Number.isInteger(n) ? String(n) : String(+n.toFixed(digits));

export const hearts = (hp: number) => `${fmt(hp / 2, 1)} ♥`;

/** Chance 0..1 -> "45%", "0.6%" */
export function pct(c: number): string {
  const v = c * 100;
  return `${v >= 10 ? Math.round(v) : v >= 1 ? +v.toFixed(1) : +v.toFixed(2)}%`;
}

// ---- images --------------------------------------------------------------------------------
// Drop PNG/JPG/WebP files into src/assets/images/<kind>/<id>.png  (kind = mobs | bosses | items | blocks | biomes)
// and they show up automatically; until then a placeholder is rendered.
const imageFiles = import.meta.glob('/src/assets/images/**/*.{png,jpg,jpeg,webp,gif}', {
  eager: true,
  import: 'default',
}) as Record<string, ImageMetadata>;

export function imageFor(kind: string, id: string, suffix = ''): ImageMetadata | null {
  return imageSource(kind, id, suffix)?.img ?? null;
}

/**
 * Like imageFor, but also says whether the hit is a 3D-model render (from <kind>/3dmodels/). Flat textures are
 * pixel art and must be scaled with `image-rendering: pixelated`; renders are smooth images and must not be.
 */
export function imageSource(kind: string, id: string, suffix = '', preferModel = false): { img: ImageMetadata; model: boolean } | null {
  // 3D-model renders live in <kind>/3dmodels/ so they stay separate from the flat texture images.
  // Icons (cards, recipes) use the flat texture first; an item's own page asks for the model first, because the
  // render is what the player sees in hand, while the flat texture is the inventory icon.
  const dirs = preferModel ? [`${kind}/3dmodels`, kind] : [kind, `${kind}/3dmodels`];
  for (const dir of dirs) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp', 'gif']) {
      const hit = imageFiles[`/src/assets/images/${dir}/${id}${suffix}.${ext}`];
      if (hit) return { img: hit, model: dir.endsWith('3dmodels') };
    }
  }
  return null;
}

/** The flat inventory texture of an item, only when it also has a 3D-model render (shown as the main image). */
export function flatIconFor(kind: string, id: string): ImageMetadata | null {
  if (!Object.keys(imageFiles).some((k) => k.startsWith(`/src/assets/images/${kind}/3dmodels/${id}.`))) return null;
  for (const ext of ['png', 'jpg', 'jpeg', 'webp', 'gif']) {
    const hit = imageFiles[`/src/assets/images/${kind}/${id}.${ext}`];
    if (hit) return hit;
  }
  return null;
}

/** Icon for any namespaced id ("prolinsuniverse:ruby") that this wiki has an item or block image for. */
export function iconFor(fullId: string): { img: ImageMetadata; model: boolean } | null {
  const m = /^prolinsuniverse:(.+)$/.exec(fullId.replace(/^#/, ''));
  if (!m || fullId.startsWith('#')) return null;
  return imageSource('items', m[1]) ?? imageSource('blocks', m[1]);
}

// ---- labels shared by cards, page headers and filters -------------------------------------
export const ITEM_KINDS: [string, string, string][] = [
  ['weapon', 'Weapons', 'Weapon'],
  ['tool', 'Tools', 'Tool'],
  ['armor', 'Armor', 'Armor'],
  ['food', 'Food', 'Food'],
  ['material', 'Materials', 'Material'],
  ['misc', 'Other items', 'Item'],
];
export const BLOCK_GROUPS: [string, string, string][] = [
  ['ore', 'Ores', 'Ore'],
  ['metal', 'Metal & gem blocks', 'Metal block'],
  ['natural', 'Natural blocks', 'Natural block'],
  ['wood', 'Wood', 'Wood block'],
  ['functional', 'Functional blocks', 'Functional block'],
  ['other', 'Other blocks', 'Block'],
];
export const itemKindLabel = (k: string) => ITEM_KINDS.find((x) => x[0] === k)?.[2] ?? 'Item';
export const blockGroupLabel = (g: string) => BLOCK_GROUPS.find((x) => x[0] === g)?.[2] ?? 'Block';

/** Biome colours as a CSS gradient, used as artwork until a biome has a screenshot. */
export function biomeGradient(b: any): string {
  const c = b?.colors ?? {};
  const stops = [c.sky, c.fog, c.water, c.foliage ?? c.grass].filter(Boolean);
  if (!stops.length) return 'linear-gradient(135deg, #1a2236, #0d1220)';
  return `linear-gradient(160deg, ${stops.join(', ')})`;
}
