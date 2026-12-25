import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ApplyPage } from './pages/ApplyPage';
import { CommitteesPage } from './pages/CommitteesPage';
import { HomePage } from './pages/HomePage';
import type { PageView } from './types';

function pageFromUrl(): PageView {
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/committees')) return 'committees';
  if (path.startsWith('/apply')) return 'apply';
  return 'home';
}

export function App() {
  const [page, setPage] = useState(pageFromUrl);
  const [committeeId, setCommitteeId] = useState('');

  useEffect(() => {
    const handlePopState = () => setPage(pageFromUrl());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (next: PageView) => {
    const url = next === 'home' ? '/' : `/${next}`;
    if (window.location.pathname !== url) window.history.pushState({}, '', url);
    setPage(next);
    window.scrollTo({ top: 0 });
  };

  const applyFor = (id: string) => {
    setCommitteeId(id);
    navigate('apply');
  };

  return (
    <>
      <Navbar currentPage={page} onNavigate={navigate} />
      <main>
        {page === 'home' && <HomePage onNavigate={navigate} />}
        {page === 'committees' && <CommitteesPage onApply={applyFor} />}
        {page === 'apply' && <ApplyPage committeeId={committeeId} onNavigate={navigate} />}
      </main>
    </>
  );
}
