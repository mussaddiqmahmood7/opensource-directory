import { HeroSection } from '@/components/sections/hero-section';
import { CategoriesSection } from '@/components/sections/categories-section';
import { FeaturedSection } from '@/components/sections/featured-section';
import { SubmitCtaSection } from '@/components/sections/submit-cta-section';
import { Suspense } from 'react';
import { SectionSkeleton } from '@/components/ui/tool-card-skeleton';
import { TopTrendingTableSection } from '@/components/sections/top-trending-table-section';
import { ContactSection } from '@/components/sections/contact-section';
import { FAQSection } from '@/components/sections/faq-section';
import { getFaqsByPlacement } from '@/lib/queries/faqs';
import type { Metadata } from 'next';

// The directory homepage is shared by every visitor and changes only when
// listings are curated, so serve it through ISR instead of querying on every hit.
export const revalidate = 900;

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.tilobox.com/' },
};

export default async function HomePage() {
  const homeFaqs = await getFaqsByPlacement('home');

  return (
    <div className="home-sections flex flex-col">
      <HeroSection />

      <Suspense fallback={<SectionSkeleton type="table" />}>
        <TopTrendingTableSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <CategoriesSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FeaturedSection />
      </Suspense>

      <SubmitCtaSection />
      <FAQSection faqs={homeFaqs} title="Frequently Asked Questions" />
      <ContactSection />
    </div>
  );
}
