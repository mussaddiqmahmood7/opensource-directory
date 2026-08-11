import {
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

export function createListingQualityReviews(listingIdColumn: AnyPgColumn) {
  return pgTable(
    'listing_quality_reviews',
    {
      listingId: uuid('listing_id')
        .primaryKey()
        .references(() => listingIdColumn, { onDelete: 'cascade' }),
      evidenceManifest: jsonb('evidence_manifest')
        .$type<Record<string, unknown>>()
        .notNull(),
      qualityReport: jsonb('quality_report')
        .$type<Record<string, unknown>>()
        .notNull(),
      contentFingerprint: text('content_fingerprint').notNull(),
      verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull(),
      createdAt: timestamp('created_at', { withTimezone: true })
        .defaultNow()
        .notNull(),
      updatedAt: timestamp('updated_at', { withTimezone: true })
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date()),
    },
    (table) => ({
      fingerprintIdx: uniqueIndex('listing_quality_reviews_fingerprint_idx').on(
        table.contentFingerprint
      ),
    })
  );
}
