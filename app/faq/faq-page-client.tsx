'use client';

import { useState } from 'react';
import { Container } from '@/components/ui/container';
import { FAQSection } from '@/components/sections/faq-section';

type FAQ = {
  id: string;
  question: string;
  answer: string;
};

function getEditDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

export function FaqPageClient({ faqs }: { faqs: FAQ[] }) {
  const [query, setQuery] = useState('');

  const searchTerms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2); // Ignore 1-2 letter words like 'is', 'a'

  let filteredFaqs = faqs;

  if (searchTerms.length > 0) {
    const scoredFaqs = faqs.map((faq) => {
      const textToSearch = (faq.question + ' ' + faq.answer).toLowerCase();
      const words = textToSearch.split(/\W+/).filter((w) => w.length > 2);
      let score = 0;

      // Score based on how many individual words match
      searchTerms.forEach((term) => {
        if (textToSearch.includes(term)) {
          score += 2; // Exact substring match is worth more
        } else {
          // Fuzzy match against individual words
          for (const word of words) {
            if (Math.abs(word.length - term.length) <= 2) {
              const distance = getEditDistance(word, term);
              // Allow 1 typo for short words, 2 typos for longer words
              if (distance === 1 || (term.length > 5 && distance === 2)) {
                score += 1;
                break; // Only score once per term
              }
            }
          }
        }
      });

      // Massive bonus score for exact phrase match
      if (textToSearch.includes(query.toLowerCase().trim())) {
        score += 10;
      }

      return { faq, score };
    });
    // Sort by highest score first
    scoredFaqs.sort((a, b) => b.score - a.score);

    if (scoredFaqs.length > 0 && scoredFaqs[0].score > 0) {
      filteredFaqs = scoredFaqs
        .filter((item, index) => {
          // Always show at least 3 items if there's at least one match (pads with other FAQs to keep UI full)
          if (index < 3) return true;
          // Show up to 6 items total, but only if they actually matched the search
          if (index < 6 && item.score > 0) return true;
          return false;
        })
        .map((item) => item.faq);
    } else {
      filteredFaqs = [];
    }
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
