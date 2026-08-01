CREATE TABLE "listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"tagline" text NOT NULL,
	"description" text NOT NULL,
	"github_url" text,
	"source_url" text NOT NULL,
	"website_url" text,
	"image_url" text,
	"category" text NOT NULL,
	"tags" text[] DEFAULT '{}',
	"license" text DEFAULT 'MIT',
	"alternative_to" text,
	"stars_count" integer DEFAULT 0,
	"stars_count_prev" integer DEFAULT 0,
	"last_commit_at" timestamp,
	"visit_count" integer DEFAULT 0,
	"meta_title" text NOT NULL,
	"meta_description" text NOT NULL,
	"schema_category" text DEFAULT 'DeveloperApplication',
	"quick_summary" text,
	"tutorial_markdown" text,
	"is_featured" boolean DEFAULT false,
	"status" text DEFAULT 'draft' NOT NULL,
	"source" text DEFAULT 'admin' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "listings_slug_unique" UNIQUE("slug"),
	CONSTRAINT "listings_github_url_unique" UNIQUE("github_url"),
	CONSTRAINT "listings_source_url_unique" UNIQUE("source_url")
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"github_url" text,
	"source_url" text NOT NULL,
	"logo_url" text,
	"website_url" text,
	"submitted_by" text,
	"note" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "submissions_source_url_unique" UNIQUE("source_url")
);
--> statement-breakpoint
CREATE INDEX "name_trgm_idx" ON "listings" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "tagline_trgm_idx" ON "listings" USING gin ("tagline" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "alternative_to_trgm_idx" ON "listings" USING gin ("alternative_to" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "tags_trgm_idx" ON "listings" USING gin (array_to_string_immutable("tags", ',') gin_trgm_ops);