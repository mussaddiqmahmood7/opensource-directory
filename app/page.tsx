import { HeroSection } from '@/components/sections/hero-section';
import { CategoriesSection } from '@/components/sections/categories-section';
import { FeaturedSection } from '@/components/sections/featured-section';
import { SubmitCtaSection } from '@/components/sections/submit-cta-section';
import { Suspense } from 'react';
import { SectionSkeleton } from '@/components/ui/tool-card-skeleton';
import { TopVisitedTableSection } from '@/components/sections/top-visited-table-section';
import { ContactSection } from '@/components/sections/contact-section';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <div className="home-sections flex flex-col">
      <HeroSection />

      <Suspense fallback={<SectionSkeleton type="table" />}>
        <TopVisitedTableSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <CategoriesSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FeaturedSection />
      </Suspense>

      <SubmitCtaSection />
      <ContactSection />
    </div>
  );
}
