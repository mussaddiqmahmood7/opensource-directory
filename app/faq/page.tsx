import type { Metadata } from 'next';
import { FaqPageClient } from './faq-page-client';
import { getFaqs } from '@/lib/queries/faqs';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Search our knowledge base or browse frequently asked questions.',
};

export default async function FaqPage() {
  const faqs = await getFaqs();

  return <FaqPageClient faqs={faqs} />;
}
