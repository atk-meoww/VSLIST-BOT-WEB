import { motion } from 'framer-motion';

export default function Stats({ players = [] }) {
  const totalPlayers = players.length;
  
  let totalTests = 0;
  players.forEach(p => {
    if (p.tiers) {
      Object.values(p.tiers).forEach(t => {
        if (t && t !== 'Unranked') {
          totalTests++;
        }
      });
    }
  });

  return (
    <section className="stats-section" style={{ padding: '80px 20px', maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h4 style={{ color: '#8892b0', fontSize: '12px', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '8px' }}>NHỮNG CON SỐ NỔI BẬT</h4>
        <h2 style={{ color: 'white', fontSize: '36px', fontWeight: '900', marginBottom: '60px' }}>Thống kê hệ thống</h2>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '60px' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <div style={{ fontSize: '72px', fontWeight: '900', color: 'white', lineHeight: '1' }}>30+</div>
            <div style={{ color: '#8892b0', fontSize: '13px', fontWeight: '700', marginTop: '16px', textTransform: 'uppercase' }}>TESTER HOẠT ĐỘNG</div>
          </div>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <div style={{ fontSize: '72px', fontWeight: '900', color: 'white', lineHeight: '1' }}>{totalPlayers > 0 ? totalPlayers.toLocaleString() : '0'}</div>
            <div style={{ color: '#8892b0', fontSize: '13px', fontWeight: '700', marginTop: '16px', textTransform: 'uppercase' }}>NGƯỜI CHƠI ĐÃ ĐƯỢC TEST</div>
          </div>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <div style={{ fontSize: '72px', fontWeight: '900', color: 'white', lineHeight: '1' }}>{totalTests > 0 ? totalTests.toLocaleString() : '0'}</div>
            <div style={{ color: '#8892b0', fontSize: '13px', fontWeight: '700', marginTop: '16px', textTransform: 'uppercase' }}>BÀI TEST ĐÃ HOÀN THÀNH</div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
