import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, Sun, Moon, Sparkles } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);

  // Initialize Dark Mode based on system or local storage preference
  useEffect(() => {
    const isDark =
      localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    setDarkMode(isDark);
    if (isDark) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setDarkMode(false);
    } else {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setDarkMode(true);
    }
  };

  // Determine Page Title
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Study Dashboard';
      case '/subjects':
        return 'Subject Management';
      case '/notes':
        return 'Study Notes';
      case '/summaries':
        return 'AI Note Summarizer';
      case '/topics':
        return 'Important Topics Extraction';
      case '/questions':
        return 'AI Question Generator';
      case '/quizzes':
        return 'Practice Quizzes';
      case '/flashcards':
        return 'AI Flashcards';
      case '/chat':
        return 'AI Doubt-Solving Chatbot';
      case '/history':
        return 'Study History Timeline';
      case '/profile':
        return 'Student Profile';
      default:
        return 'AI Smart Study Assistant';
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 transition-colors">
      <div className="flex items-center gap-3">
        {/* Toggle Button for mobile */}
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? <Sun size={20} className="text-amber-500" /> : <Moon size={20} className="text-indigo-600" />}
        </button>

        {/* User Profile Badge */}
        <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold text-sm">
            {user?.fullName?.charAt(0).toUpperCase() || 'S'}
          </div>
          <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-300 md:inline-block">
            {user?.fullName?.split(' ')[0]}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
