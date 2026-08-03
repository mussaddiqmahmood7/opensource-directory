import Link from 'next/link';
import { Container } from '@/components/ui/container';

export function SubmitCtaSection() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="bg-primary text-primary-foreground relative overflow-hidden rounded-3xl px-6 py-16 text-center sm:px-12 sm:py-20">
        <div className="relative z-10">
          <h2 className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
            Know a great open source tool?
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-lg">
            Help the community discover the best alternatives. Submit a tool and
            it will be reviewed by our team.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/submit"
              className="bg-primary text-primary-foreground rounded-full px-8 py-3.5 text-base font-semibold transition-opacity hover:opacity-90"
            >
              Submit it!
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
