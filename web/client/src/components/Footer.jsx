import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#0b0f16', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '60px 40px 40px', color: '#8b949e', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '60px', justifyContent: 'space-between' }}>
        
        {/* Left Column */}
        <div style={{ flex: '2', minWidth: '300px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <img src="/icon/logo.png" alt="VSList Logo" style={{ width: '28px', height: '28px' }} />
            <span style={{ color: 'white', fontSize: '20px', fontWeight: '800', letterSpacing: '0.5px' }}>VSList</span>
          </div>
          <p style={{ lineHeight: '1.6', maxWidth: '400px', margin: 0 }}>
            Tierlist Minecraft PvP dành cho cộng đồng Việt Nam, tối ưu cho trải nghiệm theo dõi Tier và tham gia Test.<br/><br/>
            Inspired By MCTiers, PvPTiers, và các Tierlist Minecraft PvP khác.
          </p>
        </div>

        {/* Middle Column */}
        <div style={{ flex: '1', minWidth: '150px' }}>
          <h4 style={{ color: 'white', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px', marginTop: '5px' }}>ĐIỀU HƯỚNG</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <li><Link to="/" style={{ color: '#8b949e', textDecoration: 'none', transition: 'color 0.2s', fontWeight: '500' }} onMouseEnter={e => e.target.style.color='white'} onMouseLeave={e => e.target.style.color='#8b949e'}>Trang chủ</Link></li>
            <li><Link to="/#testing-flow" style={{ color: '#8b949e', textDecoration: 'none', transition: 'color 0.2s', fontWeight: '500' }} onMouseEnter={e => e.target.style.color='white'} onMouseLeave={e => e.target.style.color='#8b949e'}>Quy trình test</Link></li>
            <li><Link to="/#faq" style={{ color: '#8b949e', textDecoration: 'none', transition: 'color 0.2s', fontWeight: '500' }} onMouseEnter={e => e.target.style.color='white'} onMouseLeave={e => e.target.style.color='#8b949e'}>FAQ</Link></li>
          </ul>
        </div>

        {/* Right Column */}
        <div style={{ flex: '1', minWidth: '150px' }}>
          <h4 style={{ color: 'white', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px', marginTop: '5px' }}>LIÊN KẾT NHANH</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <li>
              <a href="https://discord.gg/jyJPtt6r3n" target="_blank" rel="noreferrer" style={{ color: '#8b949e', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', transition: 'color 0.2s', fontWeight: '500' }} onMouseEnter={e => e.target.style.color='white'} onMouseLeave={e => e.target.style.color='#8b949e'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/></svg>
                Discord VSList
              </a>
            </li>
            <li>
              <Link to="/rankings/overall" style={{ color: '#8b949e', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', transition: 'color 0.2s', fontWeight: '500' }} onMouseEnter={e => e.target.style.color='white'} onMouseLeave={e => e.target.style.color='#8b949e'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                Bảng xếp hạng
              </Link>
            </li>
          </ul>
        </div>
      </div>
      
      {/* Bottom Copyright */}
      <div style={{ maxWidth: '1200px', margin: '40px auto 0', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', fontSize: '13px' }}>
        <p style={{ margin: 0 }}>&copy; {new Date().getFullYear()} VSList. Không liên kết với Mojang hoặc Microsoft.</p>
        <p style={{ margin: 0 }}>Created by <span className="footer-credit-name">ZirVN</span> &bull; Phát triển thêm & bảo trì bởi <span className="footer-credit-name">atk_meow</span></p>
      </div>
    </footer>
  );
}
