'use client';

import dynamic from 'next/dynamic';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';
import { useEffect, useState } from 'react';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  minHeight?: number;
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder,
  minHeight = 200,
}: MarkdownEditorProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Basic detection based on html color-scheme or data-theme
    const updateTheme = () => {
      const isDark =
        document.documentElement.style.colorScheme === 'dark' ||
        document.documentElement.dataset.theme === 'cyberpunk-slate' ||
        document.documentElement.dataset.theme === 'classic-obsidian' ||
        document.documentElement.dataset.theme === 'terminal-monochrome';
      setTheme(isDark ? 'dark' : 'light');
    };
    updateTheme();
    // Optional: observe mutations on html tag
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div data-color-mode={theme}>
      <MDEditor
        value={value}
        onChange={onChange}
        preview="live"
        height={minHeight}
        minHeight={minHeight}
        textareaProps={{
          placeholder: placeholder,
        }}
        className="!border-input w-full !rounded-md !border !bg-transparent !shadow-sm"
      />
    </div>
  );
}
