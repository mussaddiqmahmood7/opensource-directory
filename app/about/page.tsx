import type { Metadata } from 'next';
import Image from 'next/image';
import { BriefcaseBusiness, GitFork } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { FAQSection } from '@/components/sections/faq-section';
import { getAboutFaqs } from '@/lib/content/page-faqs';

export const metadata: Metadata = {
  title: 'About',
  description: 'Meet the developer behind TiloBox and learn why it was built.',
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
          <div className="from-primary/12 via-card to-card border-border border-b bg-gradient-to-br p-8 sm:p-12">
            <Image
              src="https://github.com/mussaddiqmahmood7.png"
              alt="Mussaddiq Mahmood"
              width={144}
              height={144}
              priority
              className="border-card bg-muted h-28 w-28 rounded-2xl border-4 object-cover shadow-lg sm:h-36 sm:w-36"
            />
            <p className="text-primary mt-7 text-sm font-bold tracking-wider uppercase">
              About TiloBox
            </p>
            <h1 className="text-foreground mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Hi, I&apos;m Mussaddiq Mahmood.
            </h1>
            <p className="text-muted-foreground mt-3 text-lg">
              A Full Stack Web Developer.
            </p>
          </div>

          <div className="text-muted-foreground space-y-5 p-8 text-base leading-8 sm:p-12 sm:text-lg">
            <p>
              Whenever I look for free and open-source projects, I usually have
              to search through many repositories, websites, and articles to
              collect useful resources. I created this platform to simplify that
              process by gathering everything in one place.
            </p>
            <p>
              The community also contributes by sharing useful resources, and I
              regularly add new tools and projects that I discover. My automated
              agents also help collect and organize new resources over time.
            </p>
            <p>
              If you&apos;d like to connect or just have a coffee chat, feel
              free to reach me on GitHub or LinkedIn.
            </p>

            <div className="flex flex-wrap gap-3 pt-3">
              {profileLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </Container>
      <FAQSection faqs={pageFaqs} title="About TiloBox FAQs" />
    </>
  );
}
