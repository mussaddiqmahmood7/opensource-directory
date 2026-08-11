import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  uuid,
  check,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { sql, relations } from 'drizzle-orm';
import { createListingQualityReviews } from './quality-schema';
export { contactMessages, submissions } from './community-schema';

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
    tutorialMarkdown: text('tutorial_markdown'), // single Markdown guide: setup, tutorial, and use cases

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
      authorIdx: index('listings_author_id_idx').on(table.authorId),
      publishedCreatedIdx: index('listings_published_created_at_idx')
        .on(table.createdAt)
        .where(sql`${table.status} = 'published'`),
      publishedStarsIdx: index('listings_published_stars_idx')
        .on(table.starsCount)
        .where(sql`${table.status} = 'published'`),
      publishedVisitsIdx: index('listings_published_visits_idx')
        .on(table.visitCount)
        .where(sql`${table.status} = 'published'`),
    };
  }
);

export const listingQualityReviews = createListingQualityReviews(listings.id);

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

export const alternatives = pgTable('alternatives', {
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
      categoryIdx: index('listing_categories_category_id_idx').on(
        table.categoryId
      ),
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
      tagIdx: index('listing_tags_tag_id_idx').on(table.tagId),
    };
  }
);

export const listingAlternatives = pgTable(
  'listing_alternatives',
  {
    listingId: uuid('listing_id')
      .notNull()
      .references(() => listings.id, { onDelete: 'cascade' }),
    alternativeId: uuid('alternative_id')
      .notNull()
      .references(() => alternatives.id, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.listingId, table.alternativeId] }),
    alternativeIdx: index('listing_alternatives_alternative_id_idx').on(
      table.alternativeId
    ),
  })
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
  listingAlternatives: many(listingAlternatives),
  qualityReview: one(listingQualityReviews, {
    fields: [listings.id],
    references: [listingQualityReviews.listingId],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  listingCategories: many(listingCategories),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  listingTags: many(listingTags),
}));

export const alternativesRelations = relations(alternatives, ({ many }) => ({
  listingAlternatives: many(listingAlternatives),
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

export const listingAlternativesRelations = relations(
  listingAlternatives,
  ({ one }) => ({
    listing: one(listings, {
      fields: [listingAlternatives.listingId],
      references: [listings.id],
    }),
    alternative: one(alternatives, {
      fields: [listingAlternatives.alternativeId],
      references: [alternatives.id],
    }),
  })
);

export const listingQualityReviewsRelations = relations(
  listingQualityReviews,
  ({ one }) => ({
    listing: one(listings, {
      fields: [listingQualityReviews.listingId],
      references: [listings.id],
    }),
  })
);

// ──────────────────────────────────────────────
// FAQs
// ──────────────────────────────────────────────
export const faqs = pgTable('faqs', {
  id: uuid('id').defaultRandom().primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  placements: text('placements').array().notNull(), // e.g. ['home', 'category', 'submit']
  orderIndex: integer('order_index').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});
