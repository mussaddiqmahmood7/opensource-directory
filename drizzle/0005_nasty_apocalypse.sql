CREATE TABLE "listing_quality_reviews" (
	"listing_id" uuid PRIMARY KEY NOT NULL,
	"evidence_manifest" jsonb NOT NULL,
	"quality_report" jsonb NOT NULL,
	"content_fingerprint" text NOT NULL,
	"verified_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "listing_quality_reviews" ADD CONSTRAINT "listing_quality_reviews_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "listing_quality_reviews_fingerprint_idx" ON "listing_quality_reviews" USING btree ("content_fingerprint");--> statement-breakpoint
ALTER TABLE "listing_quality_reviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON "listing_quality_reviews" FROM "anon", "authenticated";
