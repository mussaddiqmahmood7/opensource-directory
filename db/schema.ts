import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
  bigint,
  check,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// ──────────────────────────────────────────────
// Core listings table
// ──────────────────────────────────────────────
export const listings = pgTable(
  'listings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    tagline: text('tagline').notNull(), // max 160 chars
    description: text('description').notNull(),
    githubUrl: text('github_url').unique(),
    sourceUrl: text('source_url').notNull().unique(), // unique — primary dedup key
    websiteUrl: text('website_url'),
    imageUrl: text('image_url'), // constructed URL string, never an upload

    // Categorization
    category: text('category').notNull(), // 'Open Source' | 'Free SaaS' | 'AI Models'
    tags: text('tags').array().default([]), // e.g. ['typescript','docker','self-hosted']
    license: text('license').default('MIT'),
    alternativeTo: text('alternative_to'), // e.g. 'Figma', 'Notion', 'Slack'

    // GitHub signals
    starsCount: integer('stars_count').default(0),
    starsCountPrev: integer('stars_count_prev').default(0), // snapshot — used for trend delta
    lastCommitAt: timestamp('last_commit_at'), // repo health signal

    // Engagement
    visitCount: integer('visit_count').default(0), // flushed from Redis in batches

    // SEO
    metaTitle: text('meta_title').notNull(),
    metaDescription: text('meta_description').notNull(),
    schemaCategory: text('schema_category').default('DeveloperApplication'),

    // Content
    quickSummary: text('quick_summary'), // 1–2 sentences — safe field for agent output
    tutorialMarkdown: text('tutorial_markdown'), // human-curated only, optional

    // Workflow
    isFeatured: boolean('is_featured').default(false),
    status: text('status').default('draft').notNull(), // 'draft' | 'published'
    source: text('source', { enum: ['admin', 'mcp', 'public'] })
      .default('admin')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => {
    return {
      nameTrgmIdx: index('name_trgm_idx').using(
        'gin',
        sql`${table.name} gin_trgm_ops`
      ),
      taglineTrgmIdx: index('tagline_trgm_idx').using(
        'gin',
        sql`${table.tagline} gin_trgm_ops`
      ),
      alternativeToTrgmIdx: index('alternative_to_trgm_idx').using(
        'gin',
        sql`${table.alternativeTo} gin_trgm_ops`
      ),
      tagsTrgmIdx: index('tags_trgm_idx').using(
        'gin',
        sql`array_to_string_immutable(${table.tags}, ',') gin_trgm_ops`
      ),
    };
  }
);

// ──────────────────────────────────────────────
// User-submitted tools
// ──────────────────────────────────────────────
export const submissions = pgTable('submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  githubUrl: text('github_url'),
  sourceUrl: text('source_url').notNull().unique(),
  logoUrl: text('logo_url'),
  websiteUrl: text('website_url'),
  submittedBy: text('submitted_by'), // email, optional
  note: text('note'),
  status: text('status').default('pending').notNull(), // 'pending' | 'approved' | 'rejected'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ──────────────────────────────────────────────
// Public contact messages
// ──────────────────────────────────────────────
export const contactMessages = pgTable(
  'contact_messages',
  {
    id: bigint('id', { mode: 'number' })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    subject: text('subject', {
      enum: ['listing-correction', 'product-feedback', 'partnership', 'other'],
    }).notNull(),
    message: text('message').notNull(),
    status: text('status', { enum: ['unread', 'read', 'archived'] })
      .default('unread')
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check(
      'contact_messages_name_length_check',
      sql`char_length(${table.name}) between 2 and 80`
    ),
    check(
      'contact_messages_email_length_check',
      sql`char_length(${table.email}) between 3 and 254`
    ),
    check(
      'contact_messages_message_length_check',
      sql`char_length(${table.message}) between 10 and 2000`
    ),
    check(
      'contact_messages_subject_check',
      sql`${table.subject} in ('listing-correction', 'product-feedback', 'partnership', 'other')`
    ),
    check(
      'contact_messages_status_check',
      sql`${table.status} in ('unread', 'read', 'archived')`
    ),
    index('contact_messages_unread_created_at_idx')
      .on(table.createdAt)
      .where(sql`${table.status} = 'unread'`),
  ]
);
