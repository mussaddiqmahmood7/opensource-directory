import type { Metadata } from 'next';
import { SubmitClient } from './submit-client';
import { FAQSection } from '@/components/sections/faq-section';
import { getFaqsByPlacement } from '@/lib/queries/faqs';

export const metadata: Metadata = {
  title: 'Submit a Tool',
  description: 'Share a credible open-source project or free tool.',
};

export default async function SubmitPage() {
  const submitFaqs = await getFaqsByPlacement('submit');

  return (
    <>
      <SubmitClient />
      <FAQSection faqs={submitFaqs} title="Submission FAQs" />
    </>
  );
}
