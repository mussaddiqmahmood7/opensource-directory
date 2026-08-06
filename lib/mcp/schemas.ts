import { z } from 'zod';
import { CATEGORY_DISPLAY_NAMES, CATEGORY_SLUGS } from '@/lib/taxonomy';

const tutorialDescription = `Fact-checked Markdown based on the project's official README and documentation. Include descriptive headings for overview, prerequisites, installation or setup, quick start, at least three practical use cases, troubleshooting, and official resources. Include at least one copy-ready fenced code example. Never invent commands, features, URLs, or requirements.`;

const TutorialMarkdownSchema = z
  .string()
  .min(
    2500,
    'Tutorial must contain at least 2,500 characters of useful content.'
  )
  .max(20000)
  .describe(tutorialDescription)
  .superRefine((markdown, ctx) => {
    const headings = markdown.match(/^#{2,4}\s+.+$/gm) ?? [];
    if (headings.length < 6) {
      ctx.addIssue({
        code: 'custom',
        message: 'Tutorial must contain at least six descriptive headings.',
      });
    }
    if (!/use cases?/i.test(markdown)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Tutorial must include a practical use-cases section.',
      });
    }
    if (!/(install|setup|deploy|getting started)/i.test(markdown)) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Tutorial must include verified installation or setup guidance.',
      });
    }
    if ((markdown.match(/```/g) ?? []).length < 2) {
      ctx.addIssue({
        code: 'custom',
        message: 'Tutorial must include at least one fenced code example.',
      });
    }
  });

export const GithubMetricsSchema = z.object({
  starsCount: z.number().int().nonnegative(),
  lastCommitAt: z.string().datetime(),
});

export const InsertListingSchema = z
  .object({
    name: z.string().trim().min(2).max(80).describe('Official project name.'),
    slug: z
      .string()
      .max(100)
      .regex(/^[a-z0-9-]+$/)
      .describe('Unique lowercase, hyphenated TiloBox URL slug.'),
    tagline: z
      .string()
      .trim()
      .min(20)
      .max(160)
      .describe('Specific one-sentence value proposition; no generic hype.'),
    quickSummary: z
      .string()
      .trim()
      .min(100)
      .max(300)
      .describe('Two factual sentences explaining what it does and for whom.'),
    githubUrl: z
      .string()
      .url()
      .optional()
      .describe(
        'Canonical GitHub repository URL, without .git or a trailing slash.'
      ),
    websiteUrl: z
      .string()
      .url()
      .optional()
      .describe(
        'Official project website or documentation homepage, when one exists.'
      ),
    websiteUrlStatus: z
      .enum(['provided', 'not-available'])
      .describe(
        'Use provided only with websiteUrl. Use not-available only after checking the repository homepage and official README links.'
      ),
    logoUrl: z
      .string()
      .url()
      .regex(/\.(png|jpe?g|webp|svg|gif)$/i, 'Must be a valid image URL')
      .optional(),
    owner: z.string().trim().min(1).optional(),
    repo: z.string().trim().min(1).optional(),
    category: z
      .array(z.enum(CATEGORY_SLUGS))
      .min(1)
      .max(3)
      .describe(
        'One to three functional categories describing what the tool does.'
      ),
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
    license: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .default('MIT')
      .describe(
        'Verified SPDX license identifier or exact source license name.'
      ),
    alternatives: z
      .array(z.string().trim().min(2).max(80))
      .max(3)
      .default([])
      .describe(
        'Zero to three well-known products this genuinely replaces; use official product names.'
      ),
    tags: z
      .array(z.string().trim().min(2).max(40))
      .min(2)
      .max(6)
      .describe(
        'Specific technologies, features, or deployment traits; no categories.'
      ),
    tutorialMarkdown: TutorialMarkdownSchema,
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
    if (data.websiteUrlStatus === 'provided' && !data.websiteUrl) {
      ctx.addIssue({
        code: 'custom',
        message: 'websiteUrl is required when websiteUrlStatus is provided.',
        path: ['websiteUrl'],
      });
    }
    if (data.websiteUrlStatus === 'not-available' && data.websiteUrl) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Do not send websiteUrl when websiteUrlStatus is not-available.',
        path: ['websiteUrlStatus'],
      });
    }
  });

export const UpdateStarsSchema = z.object({
  slug: z.string(),
  ...GithubMetricsSchema.shape,
});

export const CheckUrlsSchema = z.object({
  urls: z.array(z.string().url()).max(50),
});

export const SearchTiloboxSchema = z.object({
  query: z.string().trim().max(100).optional(),
  category: z.enum(CATEGORY_DISPLAY_NAMES).optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(20).default(10),
});

export const UpdateListingSchema = z.object({
  slug: z.string(),
  quickSummary: z.string().trim().min(100).max(300).optional(),
  tutorialMarkdown: TutorialMarkdownSchema.optional(),
  tags: z.array(z.string().trim().min(2).max(40)).min(2).max(6).optional(),
  alternatives: z.array(z.string().trim().min(2).max(80)).max(3).optional(),
});

export const GetPendingSubmissionsSchema = z.object({
  limit: z.number().min(1).max(50).default(10),
});

export const UpdateSubmissionStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['approved', 'rejected']),
});
