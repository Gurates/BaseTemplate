import { useEffect, useState } from 'react';
import { Menu, Music2, X } from 'lucide-react';
import { conference } from '../../site/conference';
import type { PageView } from '../types';
import { Logo } from './Logo';
import { SongRequestModal } from './SongRequestModal';

const links: { label: string; page: PageView }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Committees', page: 'committees' },
  { label: 'Apply', page: 'apply' },
];

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
}

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [songOpen, setSongOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const go = (page: PageView) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const openSong = () => {
    setMenuOpen(false);
    setSongOpen(true);
  };

  const navButtons = links.map(({ label, page }) => (
    <button key={page} type="button" className="nav-link" aria-current={currentPage === page ? 'page' : undefined} onClick={() => go(page)}>
      {label}
    </button>
  ));

  return (
    <>
      <header className={`navbar${scrolled || currentPage !== 'home' ? ' navbar-solid' : ''}`}>
        <div className="navbar-inner">
          <button type="button" className="navbar-brand" aria-label={`${conference.name} home`} onClick={() => go('home')}>
            <Logo />
            <span className="navbar-name">{conference.name}</span>
            <span className="navbar-year">{conference.year}</span>
          </button>
          <nav className="navbar-links" aria-label="Main">
            {navButtons}
            {conference.songRequests && (
              <button type="button" className="nav-song-button" onClick={openSong} aria-haspopup="dialog">
                <Music2 size={16} /> Choose Your Song
              </button>
            )}
          </nav>
          <button type="button" className="navbar-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile">
          <Logo size={72} />
          {navButtons}
          {conference.songRequests && (
            <button type="button" className="btn-primary" onClick={openSong} aria-haspopup="dialog">
              <Music2 size={18} /> Choose Your Song
            </button>
          )}
        </nav>
      )}
      {songOpen && <SongRequestModal onClose={() => setSongOpen(false)} />}
    </>
  );
}
