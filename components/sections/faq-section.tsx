'use client';
import * as React from 'react';
import { useState } from 'react';
import { Container } from '@/components/ui/container';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Simple utility to strip basic markdown for SEO schema
function stripMarkdown(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold
    .replace(/\*([^*]+)\*/g, '$1') // Remove italic
    .replace(/`([^`]+)`/g, '$1') // Remove inline code
    .replace(/^[-*+]\s+/gm, '') // Remove unordered list markers
    .replace(/^\d+\.\s+/gm, '') // Remove ordered list markers
    .replace(/^>+\s+/gm, '') // Remove blockquotes
    .replace(/^#+\s+/gm, '') // Remove headings
    .replace(/\|/g, ' ') // Flatten Markdown table cells
    .replace(/\n{2,}/g, '\n')
    .trim();
}

type FAQ = {
  id: string;
  question: string;
  answer: string;
};

interface FAQSectionProps {
  faqs: FAQ[];
  title?: string;
  limit?: number;
}

export function FAQSection({
  faqs,
  title = 'Frequently Asked Questions',
  limit,
}: FAQSectionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  const toggleOpen = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (!faqs || faqs.length === 0) return null;

  const visibleFaqs = limit ? faqs.slice(0, limit) : faqs;

  // Generate JSON-LD Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: visibleFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripMarkdown(faq.answer),
      },
    })),
  };

  return (
    <section className="border-border border-t py-12">
      {/* Inject SEO Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Container>
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center text-2xl font-bold">{title}</h2>
          <div className="space-y-4">
            {visibleFaqs.map((faq) => {
              const isOpen = openIds.has(faq.id);
              return (
                <div
                  key={faq.id}
                  className="border-border bg-card rounded-lg border"
                >
                  <button
                    onClick={() => toggleOpen(faq.id)}
                    className="text-foreground flex w-full cursor-pointer items-center justify-between p-4 text-left font-semibold"
                  >
                    <span className="pr-4">{faq.question}</span>
                    <span
                      className={`shrink-0 transition-transform duration-500 ease-in-out ${
                        isOpen ? '-rotate-180' : 'rotate-0'
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="text-muted-foreground h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                  </button>
                  <div
                    className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-in-out ${
                      isOpen
                        ? 'max-h-[1000px] opacity-100'
                        : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="text-muted-foreground prose prose-sm prose-a:text-primary hover:prose-a:text-primary/80 dark:prose-invert max-w-none p-4 pt-0 leading-relaxed">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          a: ({ href, children, ...props }) => {
                            const isInternalLink = href?.startsWith('/');
                            return (
                              <a
                                href={href}
                                {...(!isInternalLink && {
                                  target: '_blank',
                                  rel: 'noopener noreferrer',
                                })}
                                {...props}
                              >
                                {children}
                              </a>
                            );
                          },
                        }}
                      >
                        {faq.answer}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
