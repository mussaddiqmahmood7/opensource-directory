/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';
import { Palette, Type } from 'lucide-react';

const THEMES = [
  { value: 'cyberpunk-slate', label: 'Cyber' },
  { value: 'classic-obsidian', label: 'Obsidian' },
  { value: 'paper-light', label: 'Paper' },
  { value: 'terminal-monochrome', label: 'Terminal' },
] as const;

const FONT_SIZES = [
  { value: 'small', label: '14px' },
  { value: 'default', label: '16px' },
  { value: 'large', label: '18px' },
  { value: 'xl', label: '20px' },
] as const;

type Theme = (typeof THEMES)[number]['value'];
type FontSize = (typeof FONT_SIZES)[number]['value'];

const THEME_KEY = 'tilobox-theme';
const FONT_SIZE_KEY = 'tilobox-font-size';

function isTheme(value: string): value is Theme {
  return THEMES.some((theme) => theme.value === value);
}

function isFontSize(value: string): value is FontSize {
  return FONT_SIZES.some((size) => size.value === value);
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme =
    theme === 'paper-light' ? 'light' : 'dark';
}

export function AccessibilityToolbar() {
  const [theme, setTheme] = useState<Theme>('cyberpunk-slate');
  const [fontSize, setFontSize] = useState<FontSize>('default');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY) || '';
    const storedFontSize = localStorage.getItem(FONT_SIZE_KEY) || '';
    const savedTheme = isTheme(storedTheme) ? storedTheme : 'cyberpunk-slate';
    const savedFontSize = isFontSize(storedFontSize)
      ? storedFontSize
      : 'default';

    setTheme(savedTheme);
    setFontSize(savedFontSize);
    applyTheme(savedTheme);
    document.documentElement.setAttribute('data-font-size', savedFontSize);
    setMounted(true);
  }, []);

  function handleThemeChange(newTheme: string) {
    if (!isTheme(newTheme)) return;
    setTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    applyTheme(newTheme);
  }

  function handleFontSizeChange(newSize: string) {
    if (!isFontSize(newSize)) return;
    setFontSize(newSize);
    localStorage.setItem(FONT_SIZE_KEY, newSize);
    document.documentElement.setAttribute('data-font-size', newSize);
  }

  if (!mounted) {
    return (
      <div
        className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto"
        aria-hidden="true"
      >
        <span className="bg-muted h-9 rounded-lg md:w-28" />
        <span className="bg-muted h-9 rounded-lg md:w-22" />
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto">
      <label className="relative min-w-0">
        <span className="sr-only">Select theme</span>
        <Palette className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
        <select
          id="theme-picker"
          value={theme}
          onChange={(event) => handleThemeChange(event.target.value)}
          className="border-border bg-card text-foreground focus:border-ring h-9 w-full min-w-0 appearance-none rounded-lg border pr-2 pl-8 text-xs font-semibold outline-none md:w-28"
          aria-label="Select theme"
        >
          {THEMES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="relative min-w-0">
        <span className="sr-only">Select font size</span>
        <Type className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
        <select
          id="font-size-picker"
          value={fontSize}
          onChange={(event) => handleFontSizeChange(event.target.value)}
          className="border-border bg-card text-foreground focus:border-ring h-9 w-full min-w-0 appearance-none rounded-lg border pr-2 pl-8 text-xs font-semibold outline-none md:w-22"
          aria-label="Select font size"
        >
          {FONT_SIZES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
