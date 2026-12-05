// Card data (chips + one or two key stats) for each kind of thing, so every grid shows the same facts.
import { fmt, itemKindLabel, blockGroupLabel } from './data';

export const RARITY_COLOR: Record<string, string> = {
  Uncommon: 'var(--rarity-uncommon)',
  Rare: 'var(--rarity-rare)',
  Epic: 'var(--rarity-epic)',
};

export function mobStats(m: any, fm?: any) {
  const hp = fm?.health ?? m?.health;
  const dmg = fm?.attackDamage ?? m?.attackDamage;
  return [
    ...(hp != null ? [{ value: `♥ ${fmt(hp)}`, label: 'HP' }] : []),
    ...(dmg != null ? [{ value: `⚔ ${fmt(dmg)}`, label: 'dmg' }] : []),
  ];
}

export function itemChips(i: any) {
  return [
    { label: itemKindLabel(i.kind) },
    ...(i.rarity && RARITY_COLOR[i.rarity] ? [{ label: i.rarity, color: RARITY_COLOR[i.rarity] }] : []),
  ];
}

export function itemStats(i: any) {
  if (i.kind === 'weapon' && i.attackDamage != null) return [{ value: `⚔ ${fmt(i.attackDamage)}`, label: 'dmg' }];
  if (i.kind === 'armor' && i.armor) return [{ value: fmt(i.armor.defense), label: 'armor' }];
  if (i.kind === 'food' && i.food) return [{ value: fmt(i.food.nutrition), label: 'hunger' }];
  if (i.kind === 'tool' && i.durability) return [{ value: fmt(i.durability), label: 'uses' }];
  return [];
}

export function blockChips(b: any) {
  return [{ label: blockGroupLabel(b.group) }];
}
