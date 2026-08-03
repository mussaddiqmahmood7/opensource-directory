CREATE TABLE "contact_messages" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "contact_messages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"email" text NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'unread' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contact_messages_name_length_check" CHECK (char_length("contact_messages"."name") between 2 and 80),
	CONSTRAINT "contact_messages_email_length_check" CHECK (char_length("contact_messages"."email") between 3 and 254),
	CONSTRAINT "contact_messages_message_length_check" CHECK (char_length("contact_messages"."message") between 10 and 2000),
	CONSTRAINT "contact_messages_subject_check" CHECK ("contact_messages"."subject" in ('listing-correction', 'product-feedback', 'partnership', 'other')),
	CONSTRAINT "contact_messages_status_check" CHECK ("contact_messages"."status" in ('unread', 'read', 'archived'))
);
--> statement-breakpoint
CREATE INDEX "contact_messages_unread_created_at_idx" ON "contact_messages" USING btree ("created_at") WHERE "contact_messages"."status" = 'unread';

--> statement-breakpoint
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE ALL ON TABLE "contact_messages" FROM "anon", "authenticated";
--> statement-breakpoint
REVOKE ALL ON SEQUENCE "contact_messages_id_seq" FROM "anon", "authenticated";
