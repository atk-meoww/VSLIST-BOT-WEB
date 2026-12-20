import { useState, useEffect } from 'react';
import axios from 'axios';
import PlayerRow from '../components/PlayerRow';
import PlayerPopup from '../components/PlayerPopup';

export default function Rankings() {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    axios.get('/api/players').then(res => {
      if (res.data.success && res.data.players) {
        const sorted = res.data.players.sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)).slice(0, 99);
        setPlayers(sorted);
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="rankings-page container" style={{ marginTop: '0' }}>
      <div style={{ 
        display: 'grid', gridTemplateColumns: '1fr auto', 
        padding: '12px 24px 12px 16px', 
        color: '#8b92a5', fontSize: '0.75rem', fontWeight: '800', letterSpacing: '1px',
        backgroundColor: '#161e2a',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        borderBottom: '1px solid rgba(255,255,255,0.03)',
        borderRadius: '0 12px 0 0'
      }}>
        <div style={{ display: 'flex' }}>
          <div style={{ width: '60px', textAlign: 'center' }}>#</div>
          <div style={{ paddingLeft: '30px' }}>PLAYER</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '50px' }}>
          <div style={{ width: '60px', textAlign: 'center' }}>REGION</div>
          <div style={{ width: '240px', textAlign: 'left', paddingLeft: '15px' }}>TIERS</div>
        </div>
      </div>
      <div className="rankings-list" style={{ paddingTop: '4px' }}>
        {players.map((p, i) => (
          <PlayerRow key={p.username} player={p} rank={i + 1} onClick={setSelectedPlayer} />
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
