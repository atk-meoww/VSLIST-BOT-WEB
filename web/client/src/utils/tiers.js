export const MODES = ['sword', 'axe', 'nethop', 'pot', 'smp', 'uhc', 'vanilla', 'mace'];

export const MODE_NAMES = {
  sword: 'Sword', axe: 'Axe', nethop: 'NethOP', pot: 'Pot',
  smp: 'SMP', uhc: 'UHC', vanilla: 'Vanilla', mace: 'Mace'
};

export function getTierPoints(tier) {
  const map = { HT1: 10, LT1: 9, HT2: 8, LT2: 7, HT3: 6, LT3: 5, HT4: 4, LT4: 3, HT5: 2, LT5: 1 };
  return map[tier] || 0;
}

export function getOverallScore(tiers) {
  return MODES.reduce((sum, m) => sum + getTierPoints(tiers?.[m] || ''), 0);
}

export function getTierColor(tier) {
  if (!tier) return '#666';
  const t = tier.toLowerCase().replace(/[^a-z0-9]/g, '');
  const colors = {
    ht1: '#feca57', lt1: '#feca57',
    ht2: '#bdc3c7', lt2: '#bdc3c7',
    ht3: '#e67e22', lt3: '#e67e22',
    ht4: '#a29bfe', lt4: '#a29bfe',
    ht5: '#55efc4', lt5: '#55efc4',
  };
  return colors[t] || '#666';
}

export function getTierColumn(tier) {
  if (!tier) return 0;
  const num = parseInt(tier.replace(/[^0-9]/g, ''));
  return num || 0;
}
