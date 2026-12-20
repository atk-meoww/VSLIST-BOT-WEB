import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Navigation from './Navigation';
import '../styles/global.css';

export default function Layout({ children }) {
  const location = useLocation();
  const showNav = location.pathname.startsWith('/rankings');

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.slice(1));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <div className="layout">
      <Header />
      {showNav && <Navigation />}
      <main className="main-content" style={{ paddingTop: showNav ? '0' : '40px' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
