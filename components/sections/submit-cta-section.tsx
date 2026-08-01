import Link from 'next/link';

export function SubmitCtaSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="bg-primary/10 border-primary/20 relative overflow-hidden rounded-3xl border p-8 text-center sm:p-16">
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
    </section>
  );
}
