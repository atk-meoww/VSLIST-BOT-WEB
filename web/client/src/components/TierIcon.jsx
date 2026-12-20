import { getTierColor } from '../utils/tiers';

export default function TierIcon({ mode, tier }) {
  const color = tier && tier !== '-' ? getTierColor(tier) : '#666';
  
  return (
    <div className="tier-icon-cell" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', width: '32px' }}>
      <div 
        className="tier-icon-circle-v5" 
        style={{ 
          border: tier && tier !== '-' ? `1.5px solid ${color}` : 'none' 
        }}
      >
        <img src={`/icon/${mode}.svg`} alt={mode} style={{ maxWidth: '20px', maxHeight: '20px', objectFit: 'contain' }} />
      </div>
      <div className="tier-icon-label" style={{ fontSize: '11px', fontWeight: '800', color: color }}>
        {tier}
      </div>
    </div>
  );
}
