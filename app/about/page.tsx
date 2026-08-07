import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BriefcaseBusiness, GitFork, Compass } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { FAQSection } from '@/components/sections/faq-section';
import { getAboutFaqs } from '@/lib/content/page-faqs';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Discover why TiloBox was built and how we simplify finding the best free and open-source software.',
};

const profileLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/mussaddiqmahmood7',
    icon: GitFork,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mussaddiq-mahmood/',
    icon: BriefcaseBusiness,
  },
];

export default function AboutPage() {
  const pageFaqs = getAboutFaqs();

  return (
    <>
      <Container as="section" size="small" className="py-16 sm:py-24">
        <div className="border-border bg-card overflow-hidden rounded-3xl border shadow-sm">
          {/* TiloBox Mission Section */}
          <div className="from-primary/12 via-card to-card border-border border-b bg-gradient-to-br p-8 sm:p-12">
            <p className="text-primary text-sm font-bold tracking-wider uppercase">
              What is TiloBox?
            </p>
            <h1 className="text-foreground mt-2 text-3xl leading-tight font-black tracking-tight sm:text-4xl">
              A simpler way to discover useful software.
            </h1>
            <p className="text-muted-foreground mt-4 text-lg sm:text-xl">
              TiloBox is a free-first directory designed for discovering
              credible open-source software, free SaaS products, developer
              utilities, self-hosted tools, and practical AI resources.
            </p>
          </div>

          <div className="text-muted-foreground space-y-6 p-8 text-base leading-8 sm:p-12 sm:text-lg">
            <p>
              Finding genuinely useful software should not require searching
              through endless repositories, overwhelming product lists, and
              outdated articles. We built TiloBox to solve this exact discovery
              problem. By bringing the most promising tools together into one
              searchable place, developers, makers, designers, and teams can
              spend far less time hunting and more time building.
            </p>
            <p>
              Our deep philosophy is simple:{' '}
              <strong className="text-foreground font-semibold">
                Open-source and self-hostable software gives you back control.
              </strong>{' '}
              It prevents expensive vendor lock-in, reduces long-term
              operational costs, and ensures you retain complete ownership of
              your data. We actively prioritize these tools in our directory to
              help you find robust, transparent solutions that you can truly
              rely on for the long haul.
            </p>
            <p>
              We focus on useful, credible options—especially open-source,
              self-hostable, and free-to-start products. Listings are
              meticulously organized to help you compare options side-by-side,
              understand what a tool does at a single glance, and find a
              practical fit for your specific work.
            </p>
            <p>
              TiloBox grows through a combination of community submissions,
              ongoing personal research, and careful review. While automation
              helps identify and organize potential resources, the goal is
              always the same: keep the directory highly useful, clear, and
              trustworthy through human curation.
            </p>

            <div className="pt-4 pb-4">
              <Link
                href="/browse"
                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-sm transition-colors"
              >
                <Compass className="h-5 w-5" />
                Browse the Directory
              </Link>
            </div>
          </div>

          {/* Founder Section */}
          <div className="bg-muted/30 border-border border-t p-8 sm:p-12">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <Image
                src="https://github.com/mussaddiqmahmood7.png"
                alt="Mussaddiq Mahmood"
                width={96}
                height={96}
                priority
                className="border-card bg-muted h-24 w-24 shrink-0 rounded-2xl border-4 object-cover shadow-sm"
              />
              <div>
                <h2 className="text-foreground text-xl font-bold">
                  Built by Mussaddiq Mahmood
                </h2>
                <p className="text-muted-foreground mt-2 text-base leading-relaxed">
                  TiloBox was created by Mussaddiq Mahmood, a full-stack web
                  developer who wanted a much better way to discover useful free
                  and open-source software. He actively builds and maintains the
                  platform, curates the resources, and is constantly improving
                  the directory with feedback from the community. Have a tool
                  suggestion, feedback, or an idea for TiloBox? Get in touch!
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {profileLinks.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-card text-foreground border-border hover:bg-muted inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold shadow-sm transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
      <FAQSection faqs={pageFaqs} title="About TiloBox FAQs" />
    </>
  );
}
