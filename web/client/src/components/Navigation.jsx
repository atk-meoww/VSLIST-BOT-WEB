import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const modes = ['overall', 'sword', 'nethop', 'pot', 'smp', 'uhc', 'axe', 'vanilla', 'mace'];

const getGlowColor = (m) => {
  const map = {
    overall: '#feca57',
    sword: '#81ecec',
    nethop: '#a29bfe',
    pot: '#ff7675',
    smp: '#00cec9',
    uhc: '#d63031',
    axe: '#74b9ff',
    vanilla: '#a29bfe',
    mace: '#b2bec3'
  };
  return map[m] || '#fff';
};

export default function Navigation() {
  const location = useLocation();
  const currentMode = location.pathname.split('/').pop() || 'overall';

  return (
    <nav className="mode-nav" style={{ background: 'transparent' }}>
      <div className="mode-nav-inner" style={{ justifyContent: 'center', width: '100%', gap: '16px' }}>
        {modes.map(m => {
          const isActive = currentMode === m;
          const glowColor = getGlowColor(m);
          let label = m === 'uhc' ? 'UHC' : m === 'smp' ? 'SMP' : m === 'nethop' ? 'NETHOT' : m.toUpperCase();
          
          return (
            <Link
              key={m}
              to={`/rankings/${m}`}
              className={`mode-tab ${isActive ? 'active' : ''}`}
              style={{ 
                position: 'relative', 
                background: 'transparent',
                border: 'none',
                padding: '12px 16px',
                color: isActive ? '#fff' : '#8b92a5',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.querySelector('img').style.filter = `drop-shadow(0 0 8px ${glowColor}80)`;
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.querySelector('img').style.filter = 'none';
                  e.currentTarget.style.color = '#8b92a5';
                }
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabUnderline"
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    left: '15%',
                    right: '15%',
                    height: '2px',
                    background: '#81ecec',
                    boxShadow: '0 0 8px rgba(129, 236, 236, 0.8)',
                    zIndex: 10
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <img 
                src={`/icon/${m}.svg`} 
                alt={m} 
                className="mode-icon" 
                style={{ 
                  position: 'relative', 
                  zIndex: 1,
                  filter: isActive ? `drop-shadow(0 0 10px ${glowColor}) drop-shadow(0 0 20px ${glowColor})` : 'none',
                  opacity: isActive ? 1 : 0.7,
                  transform: isActive ? 'scale(1.15)' : 'scale(1)'
                }} 
              />
              <span style={{ position: 'relative', zIndex: 1, fontWeight: isActive ? 800 : 600 }}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
