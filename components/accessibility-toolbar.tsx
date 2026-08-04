/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useId, useState } from 'react';
import { Palette, Type } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const THEMES = [
  { value: 'soft-slate', label: 'Soft Slate' },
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
    theme === 'soft-slate' || theme === 'paper-light' ? 'light' : 'dark';
}

export function AccessibilityToolbar() {
  const pickerId = useId();
  const [theme, setTheme] = useState<Theme>('soft-slate');
  const [fontSize, setFontSize] = useState<FontSize>('default');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_KEY) || '';
    const storedFontSize = localStorage.getItem(FONT_SIZE_KEY) || '';
    const savedTheme = isTheme(storedTheme) ? storedTheme : 'soft-slate';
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
      <Select value={theme} onValueChange={handleThemeChange}>
        <SelectTrigger
          id={`${pickerId}-theme`}
          size="sm"
          className="group min-w-0 pl-2.5 text-xs md:w-40"
          aria-label="Select theme"
        >
          <Palette className="text-muted-foreground size-3.5" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {THEMES.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={fontSize} onValueChange={handleFontSizeChange}>
        <SelectTrigger
          id={`${pickerId}-font-size`}
          size="sm"
          className="group min-w-0 pl-2.5 text-xs md:w-27"
          aria-label="Select font size"
        >
          <Type className="text-muted-foreground size-3.5" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FONT_SIZES.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
