import { getFaqs } from '@/lib/queries/faqs';
import { FaqClient } from './faq-client';

export const metadata = {
  title: 'Manage FAQs — Admin',
};

export default async function AdminFaqsPage() {
  const faqs = await getFaqs();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-(--text-primary)">
          Manage FAQs
        </h1>
        <p className="text-muted-foreground mt-2">
          Create and manage Frequently Asked Questions across the site.
        </p>
      </div>

      <FaqClient initialFaqs={faqs} />
    </div>
  );
}
