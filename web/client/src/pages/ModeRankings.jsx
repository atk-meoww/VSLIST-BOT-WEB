import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import PlayerPopup from '../components/PlayerPopup';

export default function ModeRankings() {
  const { mode } = useParams();
  const [tierColumns, setTierColumns] = useState({ 1: [], 2: [], 3: [], 4: [], 5: [] });
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    axios.get(`/api/rankings/${mode}`).then(res => {
      if (res.data.success && res.data.tierColumns) {
        setTierColumns(res.data.tierColumns);
      }
    }).catch(console.error);
  }, [mode]);

  return (
    <div className="mode-rankings-page container" style={{ marginTop: '0' }}>
      <div className="page-header" style={{ 
        padding: '20px 24px', 
        marginBottom: '20px',
        backgroundColor: '#161e2a',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '0 12px 12px 12px'
      }}>
        <h1 className="page-title" style={{ color: '#fff', fontSize: '32px', fontWeight: '800', margin: 0 }}>
          <img src={`/icon/${mode}.svg`} width="32" height="32" alt={mode} style={{ verticalAlign: 'middle', marginRight: '10px' }} />
          {mode.toUpperCase()} Rankings
        </h1>
      </div>
      <div className="tier-columns">
        {[1, 2, 3, 4, 5].map(col => (
          <div key={col} className="tier-column">
            <div className={`tier-header tier-header-${col}`}>
              <h2>TIER {col}</h2>
            </div>
            <div className="tier-column-body">
              {tierColumns[col].length === 0 ? (
                <div className="tier-empty">Không có dữ liệu</div>
              ) : (
                tierColumns[col].map(p => (
                  <div key={p.username} className="tier-card" onClick={() => setSelectedPlayer(p.username)}>
                    <div className="tier-card-inner">
                      <img src={`https://render.crafty.gg/3d/bust/${p.username}`} alt={p.username} className="tier-player-skin" />
                      <div className="tier-player-info">
                        <span className={`tier-badge tier-${p.tier.toLowerCase()}`}>{p.tier}</span>
                        <span className="tier-player-name">{p.username}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
      <PlayerPopup 
        username={selectedPlayer} 
        isOpen={!!selectedPlayer} 
        onClose={() => setSelectedPlayer(null)} 
      />
    </div>
  );
}
