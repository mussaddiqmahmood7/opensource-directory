import {
  bigint,
  check,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

export const submissions = pgTable(
  'submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    githubUrl: text('github_url'),
    sourceUrl: text('source_url').notNull().unique(),
    logoUrl: text('logo_url'),
    websiteUrl: text('website_url'),
    submittedBy: text('submitted_by'),
    note: text('note'),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] })
      .default('pending')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    check(
      'submissions_status_check',
      sql`${table.status} in ('pending', 'approved', 'rejected')`
    ),
  ]
);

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
