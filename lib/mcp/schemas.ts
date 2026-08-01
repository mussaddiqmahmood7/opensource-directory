import { z } from 'zod';

export const InsertListingSchema = z
  .object({
    name: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/), // lowercase, hyphenated only
    tagline: z.string().max(160),
    quickSummary: z.string().max(300), // 2 sentences max, no install commands
    githubUrl: z.string().url().optional(),
    websiteUrl: z.string().url().optional(),
    logoUrl: z
      .string()
      .url()
      .regex(/\.(png|jpe?g|webp|svg|gif)$/i, 'Must be a valid image URL')
      .optional(),
    owner: z.string().optional(), // GitHub repo owner, used for image URL construction
    repo: z.string().optional(), // GitHub repo name, used for image URL construction
    category: z.enum(['Open Source', 'Free SaaS', 'AI Models']),
    license: z.string().default('MIT'),
    alternativeTo: z.string().optional(),
    tags: z.array(z.string()).max(6),
  })
  .superRefine((data, ctx) => {
    if (!data.githubUrl && !data.websiteUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'At least one of githubUrl or websiteUrl must be provided.',
        path: ['websiteUrl'],
      });
    }
  });

export const UpdateStarsSchema = z.object({
  slug: z.string(),
  starsCount: z.number(),
  lastCommitAt: z.string().datetime(),
});

export const CheckUrlsSchema = z.object({
  urls: z.array(z.string().url()).max(50),
});

export const SearchTiloboxSchema = z.object({
  query: z.string().optional(),
  category: z.enum(['Open Source', 'Free SaaS', 'AI Models']).optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(20).default(10),
});
