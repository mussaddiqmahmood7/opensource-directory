import { HeroSection } from '@/components/sections/hero-section';
import { TrendingSection } from '@/components/sections/trending-section';
import { MostVisitedSection } from '@/components/sections/most-visited-section';
import { CategoriesSection } from '@/components/sections/categories-section';
import { FeaturedSection } from '@/components/sections/featured-section';
import { RecentSection } from '@/components/sections/recent-section';
import { SubmitCtaSection } from '@/components/sections/submit-cta-section';
import { Suspense } from 'react';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroSection />

      <Suspense
        fallback={
          <div className="text-muted-foreground py-12 text-center">
            Loading trending...
          </div>
        }
      >
        <TrendingSection />
      </Suspense>

      <Suspense
        fallback={
          <div className="text-muted-foreground py-12 text-center">
            Loading most visited...
          </div>
        }
      >
        <MostVisitedSection />
      </Suspense>

      <Suspense
        fallback={
          <div className="text-muted-foreground py-12 text-center">
            Loading categories...
          </div>
        }
      >
        <CategoriesSection />
      </Suspense>

      <Suspense
        fallback={
          <div className="text-muted-foreground py-12 text-center">
            Loading featured...
          </div>
        }
      >
        <FeaturedSection />
      </Suspense>

      <Suspense
        fallback={
          <div className="text-muted-foreground py-12 text-center">
            Loading recent...
          </div>
        }
      >
        <RecentSection />
      </Suspense>

      <SubmitCtaSection />
    </div>
  );
}
