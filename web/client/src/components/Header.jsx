import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

export default function Header() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isRankingsPage = location.pathname.startsWith('/rankings');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        axios.get(`/api/search?q=${query}`).then(res => {
          setResults(res.data.results || []);
          setIsOpen(true);
        }).catch(console.error);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-left">
          <Link to="/home" className="logo logo-image">
            <img src="/icon/logo.png" alt="VSList" className="logo-img" />
          </Link>
          <div className="header-divider"></div>
          <nav className="header-nav">
            {isRankingsPage ? (
              <>
                <Link to="/home" className="nav-link">
                  <span>Trang chủ</span>
                </Link>
                <Link to="/rankings/overall" className="nav-link">
                  <span>Bảng Xếp Hạng</span>
                </Link>
                <a href="https://discord.gg/jyJPtt6r3n" target="_blank" rel="noreferrer" className="nav-link">
                  <span>Discord</span>
                </a>
              </>
            ) : (
              <>
                <Link to="/rankings/overall" className="nav-link">
                  <span>Bảng Xếp Hạng</span>
                </Link>
                <Link to="/#testing-flow" className="nav-link">
                  <span>Quy Trình Test</span>
                </Link>
                <Link to="/#faq" className="nav-link">
                  <span>FAQ</span>
                </Link>
              </>
            )}
          </nav>
        </div>
        
        <div className="header-right">
          <div className="header-divider" style={{ margin: '0 20px' }}></div>
          {isRankingsPage ? (
            <div className="search-container">
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search" 
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              {isOpen && results.length > 0 && (
                <div className="search-results" style={{ display: 'block' }}>
                  {results.map(p => (
                    <div key={p.username} onClick={() => { setIsOpen(false); navigate(`/player/${p.username}`); }} style={{ display: 'flex', alignItems: 'center', padding: '10px', cursor: 'pointer', borderBottom: '1px solid #333' }}>
                      <img src={`https://render.crafty.gg/3d/bust/${p.username}`} alt={p.username} width={30} height={30} style={{ marginRight: '10px' }} />
                      <span style={{ color: '#fff' }}>{p.username}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <a href="https://discord.gg/jyJPtt6r3n" target="_blank" rel="noreferrer" className="nav-link-discord-btn" style={{ background: '#5865F2' }}>
              <img src="/icon/discord.svg" alt="Discord" className="discord-icon" style={{ filter: 'brightness(0) invert(1)' }} />
              <span style={{ color: 'white' }}>Discord</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
