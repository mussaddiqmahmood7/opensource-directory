import * as React from 'react';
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
}

export function FAQSection({
  faqs,
  title = 'Frequently Asked Questions',
}: FAQSectionProps) {
  if (!faqs || faqs.length === 0) return null;

  const visibleFaqs = faqs.slice(0, 8);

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
            {visibleFaqs.map((faq) => (
              <details
                key={faq.id}
                className="group border-border bg-card rounded-lg border p-4 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="text-foreground flex cursor-pointer items-center justify-between font-semibold">
                  <span className="pr-4">{faq.question}</span>
                  <span className="shrink-0 transition duration-300 group-open:-rotate-180">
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
                </summary>
                <div className="text-muted-foreground prose prose-sm prose-a:text-primary hover:prose-a:text-primary/80 dark:prose-invert mt-4 max-w-none leading-relaxed whitespace-pre-wrap">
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
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
