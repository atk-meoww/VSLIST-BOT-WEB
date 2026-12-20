import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';

export default function PlayerPopup({ username, onClose, isOpen }) {
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    if (isOpen && username) {
      axios.get('/api/player/' + username).then(res => {
        if (res.data && res.data.player) {
          setPlayer(res.data.player);
        } else {
          setPlayer(null);
        }
      }).catch(console.error);
    }
  }, [isOpen, username]);

  if (!isOpen) return null;

  const content = (
    <div className="popup-overlay active" onClick={onClose} style={{
      display: 'flex', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      zIndex: 2000, alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="popup-content" onClick={e => e.stopPropagation()} style={{
        background: 'rgba(20, 24, 33, 0.95)', border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '24px', padding: '32px 40px 24px', width: '90%', maxWidth: '560px',
        position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column', alignItems: 'center'
      }}>
        {/* Close Button */}
        <button onClick={onClose} style={{
          position: 'absolute', top: '16px', right: '16px', width: '32px', height: '32px',
          borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: 'none',
          color: '#8b92a5', cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {player ? (
          <>
            {/* Views */}
            <div style={{
              position: 'absolute', top: '20px', left: '20px', display: 'flex',
              alignItems: 'center', gap: '6px', color: '#8b92a5', fontSize: '0.9rem', fontWeight: 600
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              <span>{player.views ? player.views.toLocaleString() : '0'}</span>
            </div>

            {/* Avatar with optional deco */}
            <div style={{ position: 'relative', width: '100px', height: '100px', marginBottom: '16px', marginTop: '10px' }}>
              <img src={'https://render.crafty.gg/3d/bust/' + player.username} alt={player.username} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              {player.hasDiscordDeco && player.discordDecoAsset && (
                <img 
                  src={'https://cdn.discordapp.com/avatar-decoration-presets/' + player.discordDecoAsset + '.png'} 
                  alt="Deco" 
                  style={{ position: 'absolute', top: '-30%', left: '-30%', width: '160%', height: '160%', pointerEvents: 'none', objectFit: 'contain', zIndex: 10 }} 
                />
              )}
            </div>

            {/* Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <span style={{ fontSize: '1.4rem' }}>🏆</span>
              <h2 style={{
                margin: 0, fontSize: '1.6rem', fontWeight: 800,
                background: 'linear-gradient(90deg, #d6a2e8, #81ecec)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                letterSpacing: '0.5px'
              }}>{player.username}</h2>
              <div style={{ display: 'flex', gap: '4px', color: '#5a6270' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ cursor: 'pointer' }}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ cursor: 'pointer' }}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              </div>
            </div>

            {/* Main Rank Box */}
            <div style={{
              background: '#1a1f2b', borderRadius: '16px', width: '100%', padding: '24px 0',
              display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px'
            }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#fff', lineHeight: 1, marginBottom: '12px' }}>
                #{player.overallRank || '?'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '1.1rem' }}>🏆</span>
                <span style={{ color: '#feca57', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.5px' }}>OVERALL</span>
                <span style={{ color: '#8b92a5', fontSize: '1rem', marginLeft: '4px' }}>({player.overallScore || 0} points)</span>
              </div>
            </div>

            {/* Tiers Section */}
            <div style={{ color: '#8b92a5', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', marginBottom: '16px' }}>
              TIERS
            </div>
            
            <div style={{
              border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px 12px',
              width: '100%', display: 'flex', justifyContent: 'space-evenly', alignItems: 'center'
            }}>
              {['sword', 'uhc', 'axe', 'nethop', 'smp', 'pot', 'vanilla', 'mace'].map(mode => {
                const tier = player.tiers && player.tiers[mode] ? player.tiers[mode] : null;
                let tierText = '-';
                if (tier) {
                  const p = tier.split(' ');
                  if (p.length === 2) {
                     tierText = p[0].charAt(0) + 'T' + p[1];
                  } else {
                     tierText = tier;
                  }
                }
                
                const getColor = (t) => {
                  if (!t || t === '-') return '#4b5263';
                  if (t.includes('1')) return '#feca57';
                  if (t.includes('2')) return '#8b9bb4';
                  if (t.includes('3')) return '#a3673f';
                  if (t.includes('4')) return '#a29bfe';
                  if (t.includes('5')) return '#55efc4';
                  return '#4b5263';
                };

                const color = getColor(tierText);
                const isHT = tierText.startsWith('H');
                const isUnranked = tierText === '-';

                return (
                  <div key={mode} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '50%',
                      border: isUnranked ? `1.5px dashed ${color}` : `2px solid ${color}`,
                      display: 'flex', justifyContent: 'center', alignItems: 'center'
                    }}>
                      <img src={'/icon/' + mode + '.svg'} alt={mode} style={{ width: '22px', height: '22px', filter: 'brightness(0.9)' }} />
                    </div>
                    
                    <div style={{
                      background: isUnranked ? '#2a3241' : (isHT ? color : `${color}33`),
                      color: isUnranked ? '#4b5263' : (isHT ? '#fff' : color),
                      fontSize: '0.75rem', fontWeight: 800, padding: '2px 10px', borderRadius: '12px'
                    }}>
                      {tierText}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div style={{ color: '#5a6270', fontSize: '0.85rem', marginTop: '24px', fontWeight: 600 }}>
              VSList - Premium
            </div>
          </>
        ) : (
          <p style={{ color: '#8b92a5' }}>Loading...</p>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
