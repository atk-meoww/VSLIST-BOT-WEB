export function getTitle(score, rank) {
  if (score < 10) return { name: 'Rookie', icon: 'https://mctiers.com/titles/rookie.svg', color: '#a0a5b0' };
  
  if (rank === 1) return { name: 'Combat Grandmaster', icon: 'https://mctiers.com/titles/combat_grandmaster.webp', color: '#feca57' };
  if (rank >= 2 && rank <= 5) return { name: 'Combat Master', icon: 'https://mctiers.com/titles/combat_master.webp', color: '#feca57' };
  if (rank >= 6 && rank <= 56) return { name: 'Combat Ace', icon: 'https://mctiers.com/titles/combat_ace.webp', color: '#ff6b6b' };
  
  return { name: 'Combat Specialist', icon: 'https://mctiers.com/titles/combat_specialist.svg', color: '#48dbfb' };
}

export function getRankBg(rank) {
  if (rank === 1) return 'https://mctiers.com/placements/1-shimmer.svg';
  if (rank === 2) return 'https://mctiers.com/placements/2-shimmer.svg';
  if (rank === 3) return 'https://mctiers.com/placements/3-shimmer.svg';
  return 'https://mctiers.com/placements/other.svg';
}
