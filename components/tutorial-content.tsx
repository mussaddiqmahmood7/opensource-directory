'use client';

import {
  Children,
  isValidElement,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  ImageIcon,
  ListTree,
} from 'lucide-react';

type TutorialContentProps = {
  markdown: string;
  toolName: string;
};

type TutorialHeading = {
  depth: 2 | 3;
  label: string;
  id: string;
};

const CODE_KEYWORDS = new Set([
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'do',
  'else',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'import',
  'in',
  'interface',
  'let',
  'new',
  'null',
  'of',
  'return',
  'throw',
  'true',
  'try',
  'type',
  'undefined',
  'var',
  'while',
]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function plainText(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) =>
      typeof child === 'string' || typeof child === 'number'
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? plainText(child.props.children)
          : ''
    )
    .join('');
}

function extractHeadings(markdown: string): TutorialHeading[] {
  return markdown
    .split('\n')
    .map((line) => line.match(/^(##|###)\s+(.+?)\s*#*$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => ({
      depth: match[1].length as 2 | 3,
      label: match[2].replace(/[`*_~[\]()]/g, ''),
      id: slugify(match[2]),
    }));
}

function highlightLine(line: string) {
  if (line.trimStart().startsWith('#')) {
    return <span className="text-[#6a9955]">{line}</span>;
  }

  const tokens = line.split(
    /(\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*(?=\s*\()|\b[A-Za-z_$][\w$]*\b)/g
  );

  return tokens.map((token, index) => {
    if (!token) return null;
    let className = 'text-[#d4d4d4]';
    if (token.startsWith('//')) className = 'text-[#6a9955]';
    else if (/^["'`]/.test(token)) className = 'text-[#ce9178]';
    else if (/^\d/.test(token)) className = 'text-[#b5cea8]';
    else if (CODE_KEYWORDS.has(token)) className = 'text-[#c586c0]';
    else if (/^[A-Za-z_$][\w$]*$/.test(token)) className = 'text-[#9cdcfe]';

    return (
      <span key={`${token}-${index}`} className={className}>
        {token}
      </span>
    );
  });
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const copyCode = async () => {
    const value = code.replace(/\n$/, '');

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-lg border border-[#343434] bg-[#1e1e1e] shadow-[0_12px_32px_rgba(0,0,0,0.18)]">
      <div className="flex min-h-11 items-center gap-3 border-b border-[#343434] bg-[#181818] px-3 sm:px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="min-w-0 truncate font-mono text-[0.68rem] font-semibold tracking-wider text-[#9d9d9d] uppercase">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="ml-auto inline-flex min-h-8 items-center gap-1.5 rounded-md border border-[#3f3f3f] bg-[#262626] px-2.5 text-[0.7rem] font-semibold text-[#d4d4d4] transition-colors hover:bg-[#333333] focus-visible:outline-[#8fc7ff]"
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="max-h-[32rem] overflow-auto py-3 font-mono text-[0.78rem] leading-6 sm:text-[0.82rem]">
        {lines.map((line, index) => (
          <div key={index} className="flex min-w-max px-3 sm:px-4">
            <span className="mr-4 w-6 shrink-0 text-right text-[#6e7681] select-none">
              {index + 1}
            </span>
            <code className="whitespace-pre">{highlightLine(line)}</code>
          </div>
        ))}
      </div>
    </div>
  );
}

function TutorialImage({ src, alt }: ComponentPropsWithoutRef<'img'>) {
  if (!src) return null;

  return (
    <figure className="not-prose border-border bg-background/65 my-7 overflow-hidden rounded-lg border p-2 sm:p-3">
      <div className="border-border bg-card flex min-h-32 items-center justify-center overflow-hidden rounded-md border">
        {/* Markdown images have arbitrary remote dimensions, so native lazy loading is intentional here. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt || ''}
          loading="lazy"
          decoding="async"
          className="mx-auto h-auto max-h-80 w-auto max-w-full object-contain"
        />
      </div>
      {alt && (
        <figcaption className="text-muted-foreground flex items-center justify-center gap-1.5 px-2 pt-2.5 text-center text-xs leading-5">
          <ImageIcon className="size-3.5 shrink-0" /> {alt}
        </figcaption>
      )}
    </figure>
  );
}

export function TutorialContent({ markdown, toolName }: TutorialContentProps) {
  const headings = useMemo(() => extractHeadings(markdown), [markdown]);
  const readTime = Math.max(
    1,
    Math.ceil(markdown.trim().split(/\s+/).length / 180)
  );

  const components: Components = {
    pre({ children }) {
      const child = Children.toArray(children)[0];
      if (isValidElement<{ className?: string; children?: ReactNode }>(child)) {
        const language = child.props.className?.replace('language-', '') || '';
        return (
          <CodeBlock
            code={plainText(child.props.children)}
            language={language}
          />
        );
      }
      return <pre>{children}</pre>;
    },
    code({ className, children }) {
      return (
        <code
          className={`${className || ''} border-primary/15 bg-primary/8 text-primary rounded px-1.5 py-0.5 font-mono text-[0.86em] font-semibold`}
        >
          {children}
        </code>
      );
    },
    img: TutorialImage,
    h2({ children }) {
      return (
        <h2
          id={slugify(plainText(children))}
          className="border-border text-foreground mt-10 scroll-mt-28 border-b pb-3 text-2xl font-black tracking-tight first:mt-0"
        >
          {children}
        </h2>
      );
    },
    h3({ children }) {
      return (
        <h3
          id={slugify(plainText(children))}
          className="text-foreground mt-8 scroll-mt-28 text-lg font-extrabold tracking-tight"
        >
          {children}
        </h3>
      );
    },
    p({ children }) {
      return (
        <p className="text-muted-foreground mt-4 text-[0.96rem] leading-7">
          {children}
        </p>
      );
    },
    ul({ children }) {
      return (
        <ul className="text-muted-foreground marker:text-primary mt-4 grid list-disc gap-2 pl-5 leading-7">
          {children}
        </ul>
      );
    },
    ol({ children }) {
      return (
        <ol className="text-muted-foreground marker:text-primary mt-4 grid list-decimal gap-2 pl-5 leading-7 marker:font-bold">
          {children}
        </ol>
      );
    },
    li({ children }) {
      return <li className="pl-1">{children}</li>;
    },
    strong({ children }) {
      return <strong className="text-foreground font-bold">{children}</strong>;
    },
    blockquote({ children }) {
      return (
        <blockquote className="border-primary/55 bg-primary/6 text-muted-foreground my-6 rounded-r-lg border-l-4 px-4 py-3 leading-7">
          {children}
        </blockquote>
      );
    },
    hr() {
      return <hr className="border-border my-8" />;
    },
    a({ href, children }) {
      const external = href?.startsWith('http');
      return (
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          {children}
        </a>
      );
    },
    table({ children }) {
      return (
        <div className="not-prose border-border my-6 max-w-full overflow-x-auto rounded-lg border">
          <table className="w-full min-w-lg border-collapse text-left text-sm">
            {children}
          </table>
        </div>
      );
    },
  };

  return (
    <section className="border-border bg-card mt-8 overflow-hidden rounded-2xl border">
      <header className="border-border bg-muted/35 border-b px-5 py-6 sm:px-8 sm:py-7">
        <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
          <BookOpen className="size-4" /> Guided learning
        </div>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-foreground text-2xl font-black tracking-tight sm:text-3xl">
              Learn {toolName} by building
            </h2>
            <p className="text-muted-foreground mt-2 max-w-2xl leading-6">
              Practical setup notes, real use cases, and copy-ready examples in
              one focused guide.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="border-border bg-card text-muted-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold">
              <Clock3 className="size-3.5" /> {readTime} min read
            </span>
            {headings.length > 0 && (
              <span className="border-border bg-card text-muted-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold">
                <ListTree className="size-3.5" /> {headings.length} sections
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="px-5 py-6 sm:px-8 sm:py-8">
        {headings.length > 0 && (
          <details className="group border-border bg-background/65 mb-7 overflow-hidden rounded-xl border lg:hidden">
            <summary className="text-foreground flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
              <ListTree className="text-primary size-4" />
              In this guide
              <span className="border-border bg-card text-muted-foreground ml-auto rounded-md border px-2 py-0.5 text-[0.68rem] font-semibold">
                {headings.length} sections
              </span>
              <ChevronDown className="text-muted-foreground size-4 transition-transform group-open:rotate-180" />
            </summary>
            <nav
              aria-label="Mobile tutorial contents"
              className="border-border border-t p-2.5"
            >
              <ul className="grid gap-1 sm:grid-cols-2">
                {headings.map((heading, index) => (
                  <li key={`mobile-${heading.id}-${index}`}>
                    <a
                      href={`#${heading.id}`}
                      className={`text-muted-foreground hover:bg-muted hover:text-foreground block rounded-lg py-2 pr-3 text-sm leading-5 transition-colors ${
                        heading.depth === 3 ? 'pl-7' : 'pl-3'
                      }`}
                    >
                      {heading.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        )}

        <div className="grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-10 xl:grid-cols-[14rem_minmax(0,1fr)]">
          {headings.length > 0 && (
            <aside className="hidden lg:block">
              <nav
                aria-label="Tutorial contents"
                className="border-border bg-background/60 sticky top-24 rounded-lg border p-3"
              >
                <p className="text-foreground px-2 pb-2 text-xs font-bold tracking-wider uppercase">
                  In this guide
                </p>
                <ul className="grid gap-0.5">
                  {headings.map((heading, index) => (
                    <li key={`${heading.id}-${index}`}>
                      <a
                        href={`#${heading.id}`}
                        className={`text-muted-foreground hover:bg-muted hover:text-foreground block rounded-md py-1.5 pr-2 text-xs leading-5 transition-colors ${
                          heading.depth === 3 ? 'pl-5' : 'pl-2'
                        }`}
                      >
                        {heading.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}

          <div
            className={`text-foreground [&_a]:text-primary [&_tbody_tr]:border-border [&_th]:bg-muted max-w-none min-w-0 [&_a]:font-semibold [&_a]:underline-offset-4 [&_a]:hover:underline [&_tbody_tr]:border-t [&_td]:px-3 [&_td]:py-2.5 [&_th]:px-3 [&_th]:py-2.5 ${
              headings.length === 0 ? 'lg:col-span-2' : ''
            }`}
          >
            <Markdown remarkPlugins={[remarkGfm]} components={components}>
              {markdown}
            </Markdown>
          </div>
        </div>
      </div>
    </section>
  );
}
