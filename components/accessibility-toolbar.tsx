/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';

const THEMES = [
  { value: 'cyberpunk-slate', label: 'Cyberpunk Slate' },
  { value: 'classic-obsidian', label: 'Classic Obsidian' },
  { value: 'paper-light', label: 'Paper Light' },
  { value: 'terminal-monochrome', label: 'Terminal Monochrome' },
] as const;

const FONT_SIZES = [
  { value: 'small', label: 'Small (14px)' },
  { value: 'default', label: 'Default (16px)' },
  { value: 'large', label: 'Large (18px)' },
  { value: 'xl', label: 'Extra Large (20px)' },
] as const;

const THEME_KEY = 'tilobox-theme';
const FONT_SIZE_KEY = 'tilobox-font-size';

export function AccessibilityToolbar() {
  const [theme, setTheme] = useState('cyberpunk-slate');
  const [fontSize, setFontSize] = useState('default');
  const [mounted, setMounted] = useState(false);

  // Read from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'cyberpunk-slate';
    const savedFontSize = localStorage.getItem(FONT_SIZE_KEY) || 'default';

    setTheme(savedTheme);
    setFontSize(savedFontSize);

    document.documentElement.setAttribute('data-theme', savedTheme);
    document.documentElement.setAttribute('data-font-size', savedFontSize);

    setMounted(true);
  }, []);

  function handleThemeChange(newTheme: string) {
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }

  function handleFontSizeChange(newSize: string) {
    setFontSize(newSize);
    localStorage.setItem(FONT_SIZE_KEY, newSize);
    document.documentElement.setAttribute('data-font-size', newSize);
  }

  // Avoid hydration mismatch — render nothing until mounted
  if (!mounted) return null;

  return (
    <div className="flex items-center gap-3">
      <select
        id="theme-picker"
        value={theme}
        onChange={(e) => handleThemeChange(e.target.value)}
        className="border-border bg-card text-foreground focus:ring-ring h-8 rounded-md border px-2 text-xs transition-colors outline-none focus:ring-1"
        aria-label="Select theme"
      >
        {THEMES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <select
        id="font-size-picker"
        value={fontSize}
        onChange={(e) => handleFontSizeChange(e.target.value)}
        className="border-border bg-card text-foreground focus:ring-ring h-8 rounded-md border px-2 text-xs transition-colors outline-none focus:ring-1"
        aria-label="Select font size"
      >
        {FONT_SIZES.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>
    </div>
  );
}
