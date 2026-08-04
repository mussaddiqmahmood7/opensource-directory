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
  primaryKey,
} from 'drizzle-orm/pg-core';
import { sql, relations } from 'drizzle-orm';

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
    status: text('status', { enum: ['draft', 'published'] })
      .default('draft')
      .notNull(),
    source: text('source', { enum: ['admin', 'mcp', 'public'] })
      .default('admin')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),

    // Relational keys
    authorId: uuid('author_id')
      .notNull()
      .references(() => authors.id),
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
      statusCheck: check(
        'listings_status_check',
        sql`${table.status} in ('draft', 'published')`
      ),
      sourceCheck: check(
        'listings_source_check',
        sql`${table.source} in ('admin', 'mcp', 'public')`
      ),
    };
  }
);

// ──────────────────────────────────────────────
// User-submitted tools
// ──────────────────────────────────────────────
export const submissions = pgTable(
  'submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    githubUrl: text('github_url'),
    sourceUrl: text('source_url').notNull().unique(),
    logoUrl: text('logo_url'),
    websiteUrl: text('website_url'),
    submittedBy: text('submitted_by'), // email, optional
    note: text('note'),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] })
      .default('pending')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => {
    return {
      statusCheck: check(
        'submissions_status_check',
        sql`${table.status} in ('pending', 'approved', 'rejected')`
      ),
    };
  }
);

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

// ──────────────────────────────────────────────
// Categories
// ──────────────────────────────────────────────
export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ──────────────────────────────────────────────
// Tags
// ──────────────────────────────────────────────
export const tags = pgTable('tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ──────────────────────────────────────────────
// Authors
// ──────────────────────────────────────────────
export const authors = pgTable('authors', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ──────────────────────────────────────────────
// Junction Tables
// ──────────────────────────────────────────────
export const listingCategories = pgTable(
  'listing_categories',
  {
    listingId: uuid('listing_id')
      .notNull()
      .references(() => listings.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.listingId, table.categoryId] }),
    };
  }
);

export const listingTags = pgTable(
  'listing_tags',
  {
    listingId: uuid('listing_id')
      .notNull()
      .references(() => listings.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.listingId, table.tagId] }),
    };
  }
);

// ──────────────────────────────────────────────
// Relations
// ──────────────────────────────────────────────
export const listingsRelations = relations(listings, ({ one, many }) => ({
  author: one(authors, {
    fields: [listings.authorId],
    references: [authors.id],
  }),
  listingCategories: many(listingCategories),
  listingTags: many(listingTags),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  listingCategories: many(listingCategories),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  listingTags: many(listingTags),
}));

export const authorsRelations = relations(authors, ({ many }) => ({
  listings: many(listings),
}));

export const listingCategoriesRelations = relations(
  listingCategories,
  ({ one }) => ({
    listing: one(listings, {
      fields: [listingCategories.listingId],
      references: [listings.id],
    }),
    category: one(categories, {
      fields: [listingCategories.categoryId],
      references: [categories.id],
    }),
  })
);

export const listingTagsRelations = relations(listingTags, ({ one }) => ({
  listing: one(listings, {
    fields: [listingTags.listingId],
    references: [listings.id],
  }),
  tag: one(tags, {
    fields: [listingTags.tagId],
    references: [tags.id],
  }),
}));
