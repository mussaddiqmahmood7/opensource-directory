import Link from 'next/link';
import {
  ArrowUpRight,
  GitPullRequest,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Container } from '@/components/ui/container';

export function SubmitCtaSection() {
  return (
    <section className="section-base border-border border-b py-16 sm:py-20">
      <Container>
        <div className="border-primary/20 bg-card premium-shadow relative isolate overflow-hidden rounded-3xl border px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <div className="site-grid pointer-events-none absolute inset-0 -z-20 [mask-image:linear-gradient(to_right,black,transparent_78%)] opacity-30" />
          <div className="theme-ambient-glow bg-primary/15 pointer-events-none absolute -top-28 -right-20 -z-10 h-72 w-72 rounded-full blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
                <Sparkles className="h-4 w-4" /> Community powered
              </div>
              <h2 className="text-foreground mt-4 max-w-2xl text-3xl leading-tight font-black tracking-tight text-balance sm:text-4xl">
                Know a great open-source tool?
              </h2>
              <p className="text-muted-foreground mt-4 max-w-2xl text-base leading-7 sm:text-lg">
                Help makers and developers find their next favorite alternative.
                Every submission is reviewed for quality, usefulness, and fit.
              </p>
              <div className="text-muted-foreground mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <span className="flex items-center gap-2">
                  <GitPullRequest className="text-primary h-4 w-4" /> Human
                  reviewed
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="text-primary h-4 w-4" /> Free to
                  submit
                </span>
              </div>
            </div>
            <div className="flex lg:justify-end">
              <Link
                href="/submit"
                className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-7 text-sm font-bold transition-all hover:-translate-y-0.5 sm:w-auto sm:rounded-full"
              >
                Submit a tool
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
