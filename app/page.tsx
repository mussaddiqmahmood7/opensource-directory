import { HeroSection } from '@/components/sections/hero-section';
import { TrendingSection } from '@/components/sections/trending-section';
import { MostVisitedSection } from '@/components/sections/most-visited-section';
import { CategoriesSection } from '@/components/sections/categories-section';
import { FeaturedSection } from '@/components/sections/featured-section';
import { RecentSection } from '@/components/sections/recent-section';
import { SubmitCtaSection } from '@/components/sections/submit-cta-section';
import { Suspense } from 'react';
import { SectionSkeleton } from '@/components/ui/tool-card-skeleton';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />

      <Suspense fallback={<SectionSkeleton />}>
        <TrendingSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <MostVisitedSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <CategoriesSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <FeaturedSection />
      </Suspense>

      <Suspense fallback={<SectionSkeleton />}>
        <RecentSection />
      </Suspense>

      <SubmitCtaSection />
    </div>
  );
}
