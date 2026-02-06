
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Feed } from './components/Feed';
import { Editor } from './components/Editor';
import { EssayViewer } from './components/EssayViewer';
import { ViewState } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('feed');
  const [currentEssayId, setCurrentEssayId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (localStorage.getItem('theme') === 'dark') return true;
    if (localStorage.getItem('theme') === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const handleHashChange = useCallback(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/essay/')) {
      const id = hash.replace('#/essay/', '');
      setCurrentEssayId(id);
      setView('viewer');
    } else if (hash === '#/new') {
      setView('editor');
      setCurrentEssayId(null);
    } else if (hash.startsWith('#/edit/')) {
      const id = hash.replace('#/edit/', '');
      setCurrentEssayId(id);
      setView('edit-existing');
    } else {
      setView('feed');
      setCurrentEssayId(null);
    }
    // Scroll to top on navigation
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleHashChange]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const navigateTo = (newView: ViewState, id?: string) => {
    if (newView === 'feed') window.location.hash = '';
    else if (newView === 'editor') window.location.hash = '/new';
    else if (newView === 'viewer' && id) window.location.hash = `/essay/${id}`;
    else if (newView === 'edit-existing' && id) window.location.hash = `/edit/${id}`;
  };

  return (
    <div className="min-h-screen selection:bg-zinc-200 dark:selection:bg-zinc-800">
      <Header 
        toggleDarkMode={toggleDarkMode} 
        isDarkMode={isDarkMode} 
        onNewPost={() => navigateTo('editor')}
        onLogoClick={() => navigateTo('feed')}
      />
      
      <main className="container mx-auto px-6 pt-28 pb-20 max-w-[680px]">
        <div className="fade-in">
          {view === 'feed' && <Feed onEssayClick={(id) => navigateTo('viewer', id)} />}
          {view === 'editor' && <Editor onPublish={(id) => navigateTo('viewer', id)} />}
          {view === 'edit-existing' && currentEssayId && (
            <Editor 
              id={currentEssayId} 
              onPublish={(id) => navigateTo('viewer', id)} 
            />
          )}
          {view === 'viewer' && currentEssayId && (
            <EssayViewer 
              id={currentEssayId} 
              onEdit={(id) => navigateTo('edit-existing', id)}
              onDelete={() => navigateTo('feed')}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
