export default function TierJourney() {
  const points = [
    { label: 'LT5', color: '#919ea5', x: 0, y: 100 },
    { label: 'HT4', color: '#97d8a5', x: 22, y: 82 },
    { label: 'HT3', color: '#ffab6e', x: 48, y: 62 },
    { label: 'LT2', color: '#c1dafb', x: 75, y: 30 },
    { label: 'HT1', color: '#fcd34d', x: 100, y: 0 }
  ];

  return (
    <div style={{
      marginTop: '40px',
      maxWidth: '450px',
      backgroundColor: 'rgba(32, 43, 56, 0.8)',
      borderRadius: '24px',
      padding: '24px',
      boxShadow: '0 18px 45px rgba(0,0,0,0.25)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.05)',
      textAlign: 'left'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <p style={{ margin: 0, fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', color: '#8892b0' }}>
            Hệ thống Tier
          </p>
          <h3 style={{ margin: '4px 0 0 0', fontSize: '20px', fontWeight: 'bold', color: 'white' }}>
            Hành trình leo Rank
          </h3>
        </div>
        <div style={{ backgroundColor: '#172331', padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', color: '#d8e2ee' }}>
          10 Cấp Bậc
        </div>
      </div>

      {/* Chart Area */}
      <div style={{
        position: 'relative',
        height: '150px',
        backgroundColor: 'rgba(23, 35, 49, 0.7)',
        borderRadius: '16px',
        padding: '30px',
        marginBottom: '16px',
        overflow: 'hidden'
      }}>
        {/* Grid Background */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '30px 30px'
        }}></div>

        {/* Chart Content Area */}
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          
          {/* SVG Line */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="tier-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                {points.map((p, i) => (
                  <stop key={i} offset={`${p.x}%`} stopColor={p.color} />
                ))}
              </linearGradient>
            </defs>
            <path 
              d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`} 
              fill="none" 
              stroke="url(#tier-line-grad)" 
              strokeWidth="2" 
            />
          </svg>

          {/* Points & Labels */}
          {points.map((p, idx) => (
            <div key={idx} style={{ 
              position: 'absolute', 
              left: `${p.x}%`, 
              top: `${p.y}%`, 
              transform: 'translate(-50%, -50%)', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center' 
            }}>
              <div style={{ 
                width: '12px', 
                height: '12px', 
                borderRadius: '50%', 
                backgroundColor: p.color, 
                boxShadow: `0 0 10px ${p.color}`,
                border: '2px solid rgba(23, 35, 49, 1)'
              }}></div>
              <span style={{ 
                position: 'absolute',
                top: p.y > 50 ? '16px' : 'auto',
                bottom: p.y <= 50 ? '16px' : 'auto',
                color: 'white', 
                fontSize: '13px', 
                fontWeight: 'bold'
              }}>
                {p.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Text */}
      <p style={{ margin: 0, paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.07)', fontSize: '14px', color: '#aeb9c7', lineHeight: '1.6' }}>
        Mỗi Mode có Tier riêng, Tier càng cao thì điểm tổng càng tăng trên bảng xếp hạng.
      </p>
    </div>
  );
}
