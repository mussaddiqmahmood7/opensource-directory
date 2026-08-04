'use client';

import { FormEvent, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  MessageSquareText,
  ShieldCheck,
} from 'lucide-react';
import { Container } from '@/components/ui/container';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const fieldClass =
  'border-input bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/15 min-h-11 w-full rounded-md border px-3.5 text-sm outline-none transition focus:ring-4';

export function ContactSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [feedback, setFeedback] = useState('');
  const [messageLength, setMessageLength] = useState(0);
  const [subject, setSubject] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('submitting');
    setFeedback('');

    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const response = await fetch('/api/v1/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || 'We could not send your message.');
      }

      formRef.current?.reset();
      setMessageLength(0);
      setSubject('');
      setStatus('success');
      setFeedback('Message received. Thanks—we will get back to you soon.');
    } catch (error) {
      setStatus('error');
      setFeedback(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    }
  }

  return (
    <section
      id="contact"
      className="section-alt border-border scroll-mt-20 border-b py-16 sm:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:py-6">
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <MessageSquareText className="h-4 w-4" /> Contact TiloBox
            </div>
            <h2 className="text-foreground mt-4 max-w-xl text-3xl leading-tight font-black tracking-tight text-balance sm:text-4xl">
              Help us make discovery better.
            </h2>
            <p className="text-muted-foreground mt-5 max-w-xl leading-7">
              Spot an incorrect listing, have a partnership idea, or want to
              improve the directory? Send us the context and we will route it to
              the right person.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="flex items-start gap-3">
                <span className="bg-primary/10 text-primary mt-0.5 rounded-lg p-2">
                  <Clock3 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-foreground text-sm font-semibold">
                    Thoughtful replies
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    We usually respond within two business days.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="bg-primary/10 text-primary mt-0.5 rounded-lg p-2">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-foreground text-sm font-semibold">
                    Your details stay private
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    Contact details are used only to answer your message.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-border bg-card premium-shadow rounded-xl border p-5 sm:p-8">
            <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="text-foreground mb-2 block text-sm font-semibold"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={80}
                    required
                    className={fieldClass}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="text-foreground mb-2 block text-sm font-semibold"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    className={fieldClass}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="text-foreground mb-2 block text-sm font-semibold"
                >
                  What can we help with?
                </label>
                <Select
                  name="subject"
                  required
                  value={subject}
                  onValueChange={setSubject}
                >
                  <SelectTrigger
                    id="contact-subject"
                    aria-label="What can we help with?"
                    className="focus:border-primary focus:ring-primary/15"
                  >
                    <SelectValue placeholder="Select a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="listing-correction">
                      Listing correction
                    </SelectItem>
                    <SelectItem value="product-feedback">
                      Product feedback
                    </SelectItem>
                    <SelectItem value="partnership">Partnership</SelectItem>
                    <SelectItem value="other">Something else</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label
                    htmlFor="contact-message"
                    className="text-foreground text-sm font-semibold"
                  >
                    Message
                  </label>
                  <span className="text-muted-foreground text-xs">
                    {messageLength}/2000
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  minLength={10}
                  maxLength={2000}
                  required
                  onChange={(event) =>
                    setMessageLength(event.target.value.length)
                  }
                  className={`${fieldClass} resize-y py-3 leading-6`}
                  placeholder="Tell us what you noticed, what you are building, or how we can help."
                />
              </div>

              <div className="absolute -left-[10000px]" aria-hidden="true">
                <label htmlFor="contact-company">Company</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p
                  className={`flex min-h-5 items-center gap-2 text-sm ${
                    status === 'error'
                      ? 'text-destructive'
                      : 'text-muted-foreground'
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {status === 'success' && (
                    <CheckCircle2 className="text-primary h-4 w-4 shrink-0" />
                  )}
                  {feedback || 'All fields are required.'}
                </p>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-md px-6 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending
                    </>
                  ) : (
                    <>
                      Send message <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
