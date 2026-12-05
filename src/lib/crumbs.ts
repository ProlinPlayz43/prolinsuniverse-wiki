// Section + category shown above the title of detail pages ("Items / Weapon").
import { BASE, href, items, blocks, biomes, mobById, itemKindLabel, blockGroupLabel } from './data';

const SECTIONS: Record<string, string> = { mobs: 'Mobs', bosses: 'Bosses', items: 'Items', blocks: 'Blocks', biomes: 'Biomes' };

export function crumbsFor(pathname: string): { section: { label: string; href: string }; sub?: string } | null {
  const rest = pathname.slice(BASE.length).replace(/^\/+|\/+$/g, '');
  const [section, slug, ...more] = rest.split('/');
  if (!SECTIONS[section] || !slug || more.length) return null;
  let sub: string | undefined;
  if (section === 'items') sub = itemKindLabel(items.find((i) => i.slug === slug)?.kind);
  else if (section === 'blocks') sub = blockGroupLabel(blocks.find((b) => b.slug === slug)?.group);
  else if (section === 'biomes') sub = biomes.find((b) => b.id === slug)?.dimension ? `${biomes.find((b) => b.id === slug)?.dimension} dimension` : undefined;
  else if (section === 'bosses') sub = 'Boss';
  else if (section === 'mobs') sub = mobById(slug)?.category === 'monster' ? 'Monster' : 'Creature';
  return { section: { label: SECTIONS[section], href: href(section) }, sub };
}
