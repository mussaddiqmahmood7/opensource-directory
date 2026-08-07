'use client';

import { useSearchParams } from 'next/navigation';
import { FAQSection } from './faq-section';
import { useMemo } from 'react';

type FAQ = {
  id: string;
  question: string;
  answer: string;
  placements: string[];
};

interface BrowseFaqSectionProps {
  preloadedFaqs: FAQ[];
}

export function BrowseFaqSection({ preloadedFaqs }: BrowseFaqSectionProps) {
  const searchParams = useSearchParams();

  const filteredFaqs = useMemo(() => {
    const hasCategory = searchParams.getAll('categories').length > 0;
    const hasLicense = searchParams.getAll('licenses').length > 0;
    const hasAlternative = searchParams.getAll('alternatives').length > 0;
    const hasPopularity = searchParams.getAll('stars').length > 0;

    // Determine which placements are currently active based on filters
    const activePlacements = new Set<string>();

    // Always fallback to browse if no filters are active (or even if they are, we can include general browse FAQs)
    if (!hasCategory && !hasLicense && !hasAlternative && !hasPopularity) {
      activePlacements.add('browse');
    } else {
      if (hasCategory) activePlacements.add('category');
      if (hasLicense) activePlacements.add('license');
      if (hasAlternative) activePlacements.add('alternative');
      if (hasPopularity) activePlacements.add('popularity');
    }

    return preloadedFaqs.filter((faq) =>
      faq.placements.some((placement) => activePlacements.has(placement))
    );
  }, [searchParams, preloadedFaqs]);

  if (filteredFaqs.length === 0) return null;

  return <FAQSection faqs={filteredFaqs} title="Browse FAQs" />;
}
