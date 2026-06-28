import React, { useEffect, useState } from 'react';

const ThemeToggle = ({ theme: propTheme, setTheme: propSetTheme }) => {
  const [localTheme, setLocalTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const theme = propTheme !== undefined ? propTheme : localTheme;
  const setTheme = propSetTheme !== undefined ? propSetTheme : setLocalTheme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <button 
      onClick={toggleTheme}
      className="btn btn-outline"
      style={{
        padding: '8px 12px',
        borderRadius: 'var(--radius-full)',
        fontSize: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        background: 'var(--bg-tertiary)',
        color: 'var(--text-primary)',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-sm)'
      }}
      aria-label="تغییر پوسته"
    >
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
};

export default ThemeToggle;
