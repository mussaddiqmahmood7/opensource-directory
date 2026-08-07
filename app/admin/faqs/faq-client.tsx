'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MarkdownEditor } from '@/components/ui/markdown-editor';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  createFAQ,
  updateFAQ,
  deleteFAQ,
  type FAQInput,
} from '@/lib/actions/admin-faqs';
import { useRouter } from 'next/navigation';

type FAQ = {
  id: string;
  question: string;
  answer: string;
  placements: string[];
  orderIndex: number;
};

const PLACEMENT_OPTIONS = [
  { value: 'home', label: 'Home' },
  { value: 'submit', label: 'Submit' },
  { value: 'browse', label: 'Browse' },
  { value: 'category', label: 'Categories' },
  { value: 'alternative', label: 'Alternatives' },
  { value: 'license', label: 'Licenses' },
  { value: 'popularity', label: 'Popularity' },
];

export function FaqClient({ initialFaqs }: { initialFaqs: FAQ[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FAQInput>({
    question: '',
    answer: '',
    placements: [],
    orderIndex: 0,
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleEdit = (faq: FAQ) => {
    setEditingId(faq.id);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      placements: faq.placements || [],
      orderIndex: faq.orderIndex,
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ question: '', answer: '', placements: [], orderIndex: 0 });
  };

  const handlePlacementChange = (value: string) => {
    setFormData((prev) => {
      const current = prev.placements || [];
      if (current.includes(value)) {
        return { ...prev, placements: current.filter((p) => p !== value) };
      }
      return { ...prev, placements: [...current, value] };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await updateFAQ(editingId, formData);
      } else {
        await createFAQ(formData);
      }
      handleCancel();
      router.refresh();
      // Optimistic update omitted for brevity, router.refresh will fetch new data
    } catch (error) {
      console.error(error);
      alert('Failed to save FAQ');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this FAQ?')) return;
    setLoading(true);
    try {
      await deleteFAQ(id);
      router.refresh();
    } catch (error) {
      console.error(error);
      alert('Failed to delete FAQ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-md border p-6">
        <h2 className="mb-4 text-xl font-semibold">
          {editingId ? 'Edit FAQ' : 'Create New FAQ'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Question</label>
            <Input
              required
              value={formData.question}
              onChange={(e) =>
                setFormData({ ...formData, question: e.target.value })
              }
              placeholder="e.g., How do I submit a tool?"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">
              Answer (Markdown supported)
            </label>
            <MarkdownEditor
              value={formData.answer}
              onChange={(val) =>
                setFormData({ ...formData, answer: val || '' })
              }
              placeholder="The answer to the question..."
              minHeight={150}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">
              Show on Placements
            </label>
            <div className="flex flex-wrap gap-4">
              {PLACEMENT_OPTIONS.map((opt) => (
                <label key={opt.value} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.placements.includes(opt.value)}
                    onChange={() => handlePlacementChange(opt.value)}
                    className="text-primary focus:ring-primary rounded border-gray-300"
                  />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : editingId ? 'Update FAQ' : 'Create FAQ'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Question</TableHead>
              <TableHead>Placements</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialFaqs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center">
                  No FAQs found.
                </TableCell>
              </TableRow>
            ) : (
              initialFaqs.map((faq) => (
                <TableRow key={faq.id}>
                  <TableCell className="font-medium">{faq.question}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {faq.placements?.map((p) => (
                        <span
                          key={p}
                          className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(faq)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(faq.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
