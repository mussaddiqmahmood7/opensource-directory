import { z } from 'zod';

export const GithubMetricsSchema = z.object({
  starsCount: z.number().int().nonnegative(),
  lastCommitAt: z.string().datetime(),
});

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
    category: z
      .array(
        z.enum([
          'open-source',
          'free-saas',
          'ai-models',
          'developer-tools',
          'frameworks',
        ])
      )
      .max(5)
      .optional(),
    author: z.enum([
      'spark-gemini',
      'gemini',
      'openai',
      'claude',
      'claude-fable',
      'gpt-5.5',
      'gpt-5.6-sol',
      'gpt-4o',
      'cursor',
      'windsurf',
      'cline',
      'bolt',
      'v0',
      'admin',
    ]), // Strictly forces the agent to use one of these recognized models/authors
    license: z.string().default('MIT'),
    alternativeTo: z.string().optional(),
    tags: z.array(z.string()).max(6),
    tutorialMarkdown: z.string().optional(),
    status: z.enum(['draft', 'published']).default('draft'),
    githubMetrics: GithubMetricsSchema.optional(),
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
  ...GithubMetricsSchema.shape,
});

export const BulkUpdateGithubMetricsSchema = z.object({
  items: z.array(UpdateStarsSchema).min(1).max(100),
});

export const ListGithubSyncTargetsSchema = z.object({
  afterSlug: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(100),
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

export const UpdateListingSchema = z.object({
  slug: z.string(),
  quickSummary: z.string().max(300).optional(),
  tutorialMarkdown: z.string().optional(),
  tags: z.array(z.string()).max(6).optional(),
  alternativeTo: z.string().optional(),
  status: z.enum(['draft', 'published']).optional(),
});

export const GetPendingSubmissionsSchema = z.object({
  limit: z.number().min(1).max(50).default(10),
});

export const UpdateSubmissionStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['approved', 'rejected']),
});
