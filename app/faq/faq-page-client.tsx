'use client';

import { useState } from 'react';
import { Container } from '@/components/ui/container';
import { FAQSection } from '@/components/sections/faq-section';

type FAQ = {
  id: string;
  question: string;
  answer: string;
};

export function FaqPageClient({ faqs }: { faqs: FAQ[] }) {
  const [query, setQuery] = useState('');

  const searchTerms = query
    .toLowerCase()
    .split(/\\s+/)
    .filter((term) => term.length > 2); // Ignore 1-2 letter words like 'is', 'a'

  let filteredFaqs = faqs;

  if (searchTerms.length > 0) {
    const scoredFaqs = faqs
      .map((faq) => {
        const textToSearch = (faq.question + ' ' + faq.answer).toLowerCase();
        let score = 0;

        // Score based on how many individual words match
        searchTerms.forEach((term) => {
          if (textToSearch.includes(term)) {
            score += 1;
          }
        });

        // Massive bonus score for exact phrase match
        if (textToSearch.includes(query.toLowerCase().trim())) {
          score += 10;
        }

        return { faq, score };
      })
      .filter((item) => item.score > 0); // Only keep if at least 1 word matches

    // Sort by highest score first
    scoredFaqs.sort((a, b) => b.score - a.score);

    filteredFaqs = scoredFaqs.map((item) => item.faq);
  }

  return (
    <Container className="py-12 md:py-20">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <h1 className="mb-4 text-4xl font-black tracking-tight sm:text-5xl">
          How can we help?
        </h1>
        <p className="text-muted-foreground mb-8 text-lg">
          Search our knowledge base or browse frequently asked questions below.
        </p>
        <div className="relative mx-auto max-w-xl">
          {/* We use a standard input here for instant local filtering, rather than the URL-syncing SearchBar component used globally */}
          <input
            type="search"
            placeholder="Search FAQs..."
            className="border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/15 min-h-14 w-full rounded-full border px-6 text-base shadow-sm transition outline-none focus:ring-4"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredFaqs.length > 0 ? (
        <FAQSection faqs={filteredFaqs} title="" />
      ) : (
        <div className="text-muted-foreground py-12 text-center">
          No FAQs found matching &quot;{query}&quot;.
        </div>
      )}
    </Container>
  );
}
