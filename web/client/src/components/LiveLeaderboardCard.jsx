import { Link } from 'react-router-dom';

export default function LiveLeaderboardCard({ topPlayers }) {
  const modes = [
    { name: 'SWORD', icon: '/icon/sword.svg', path: '/rankings/sword' },
    { name: 'NETHOT', icon: '/icon/nethot.svg', path: '/rankings/nethot' },
    { name: 'POT', icon: '/icon/pot.svg', path: '/rankings/pot' },
    { name: 'SMP', icon: '/icon/smp.svg', path: '/rankings/smp' },
    { name: 'UHC', icon: '/icon/uhc.svg', path: '/rankings/uhc' },
    { name: 'AXE', icon: '/icon/axe.svg', path: '/rankings/axe' },
    { name: 'VANILLA', icon: '/icon/vanilla.svg', path: '/rankings/vanilla' },
    { name: 'MACE', icon: '/icon/mace.svg', path: '/rankings/mace' },
  ];

  const getTrophyIcon = (index) => {
    if (index === 0) return '/icon/t1.svg';
    if (index === 1) return '/icon/t2.svg';
    if (index === 2) return '/icon/t3.svg';
    return null;
  };

  return (
    <div style={{
      backgroundColor: '#1b2633',
      borderRadius: '32px',
      padding: '24px',
      boxShadow: '0 18px 50px rgba(0,0,0,0.28)',
      backdropFilter: 'blur(16px)',
      position: 'relative',
      overflow: 'hidden',
      maxWidth: '500px',
      width: '100%',
      margin: '0 auto'
    }}>
      {/* Background Glows */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: '160px', height: '160px', borderRadius: '50%', backgroundColor: 'rgba(34,211,238,0.04)', filter: 'blur(30px)' }}></div>
      <div style={{ position: 'absolute', inset: '-16px', borderRadius: '32px', backgroundColor: 'rgba(34,211,238,0.035)', filter: 'blur(40px)', zIndex: 0 }}></div>

      <div style={{ position: 'relative', zIndex: 10 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f87171', position: 'relative' }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', backgroundColor: '#f87171', animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite' }}></div>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', color: '#8892b0' }}>Live Leaderboard</span>
            </div>
            <h2 style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '900', color: 'white' }}>Top Players</h2>
          </div>
          
          <div style={{ position: 'relative' }}>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '6px 14px', fontSize: '13px', fontWeight: '900', color: 'white' }}>
              Overall
            </div>
            <img src="/icon/overall.svg" alt="" style={{ position: 'absolute', top: '-15px', right: '-15px', width: '32px', height: '32px', transform: 'rotate(15deg)', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))' }} />
          </div>
        </div>

        {/* Top 3 Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          {topPlayers.map((p, i) => (
            <Link key={p.username} to={`/player/${p.username}`} style={{ textDecoration: 'none' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                backgroundColor: 'rgba(18,32,45,0.85)', 
                borderRadius: '16px', 
                padding: '12px 16px',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(18,32,45,0.85)'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '60px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '900', color: 'rgba(255,255,255,0.9)' }}>#{i + 1}</span>
                  {getTrophyIcon(i) && <img src={getTrophyIcon(i)} alt={`Top ${i+1}`} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />}
                </div>
                <div style={{ position: 'relative', width: '40px', height: '48px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', margin: '0 12px' }}>
                  <img src={`https://render.crafty.gg/3d/bust/${p.username}`} alt={p.username} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '150px' }}>{p.username}</div>
                  <div style={{ fontSize: '12px', color: '#8892b0' }}>{p.overallScore || 0} points</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Separator */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', margin: '0 -24px 20px -24px' }}></div>

        {/* Modes Leaderboard Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '2px', color: '#8892b0' }}>Modes Leaderboard</span>
          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#8892b0' }}>8 Chế Độ</span>
        </div>

        {/* Modes Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {modes.map((mode) => (
            <Link key={mode.name} to={mode.path} style={{ textDecoration: 'none' }}>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center',
                backgroundColor: 'rgba(18,32,45,0.5)',
                borderRadius: '16px',
                height: '76px',
                transition: 'all 0.2s',
                border: '1px solid transparent'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1d2a38';
                e.currentTarget.style.border = '1px solid rgba(255,255,255,0.08)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(18,32,45,0.5)';
                e.currentTarget.style.border = '1px solid transparent';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
              >
                <img src={mode.icon} alt={mode.name} style={{ width: '32px', height: '32px', marginBottom: '8px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }} />
                <span style={{ fontSize: '11px', fontWeight: '900', color: '#8892b0' }}>{mode.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      
      <style>{`
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
