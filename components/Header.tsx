
import React from 'react';
import { Sun, Moon, Plus, Feather } from 'lucide-react';

interface HeaderProps {
  toggleDarkMode: () => void;
  isDarkMode: boolean;
  onNewPost: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ toggleDarkMode, isDarkMode, onNewPost, onLogoClick }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#fafafa]/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-zinc-200/50 dark:border-zinc-800/50 transition-colors">
      <div className="container mx-auto px-6 h-14 flex items-center justify-between max-w-[680px]">
        <button 
          onClick={onLogoClick}
          className="flex items-center gap-2 hover:opacity-60 transition-opacity active:scale-95 duration-200"
        >
          <Feather className="w-5 h-5" />
          <span className="text-sm font-bold tracking-tight uppercase tracking-widest">Write On</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850 transition-all active:scale-90"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={onNewPost}
            className="flex items-center gap-1.5 bg-[#171717] dark:bg-[#f5f5f5] text-white dark:text-[#171717] px-4 py-1.5 rounded-full text-xs font-semibold hover:opacity-90 transition-all active:scale-95 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
      </div>
    </header>
  );
};
