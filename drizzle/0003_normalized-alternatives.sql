CREATE TABLE "alternatives" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "alternatives_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "listing_alternatives" (
	"listing_id" uuid NOT NULL,
	"alternative_id" uuid NOT NULL,
	CONSTRAINT "listing_alternatives_listing_id_alternative_id_pk" PRIMARY KEY("listing_id","alternative_id")
);
--> statement-breakpoint
ALTER TABLE "listing_alternatives" ADD CONSTRAINT "listing_alternatives_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_alternatives" ADD CONSTRAINT "listing_alternatives_alternative_id_alternatives_id_fk" FOREIGN KEY ("alternative_id") REFERENCES "public"."alternatives"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listing_alternatives_alternative_id_idx" ON "listing_alternatives" USING btree ("alternative_id");--> statement-breakpoint
INSERT INTO "alternatives" ("name", "slug")
SELECT DISTINCT ON (normalized_slug)
	btrim("alternative_to"), normalized_slug
FROM "listings"
CROSS JOIN LATERAL (
	SELECT trim(both '-' from regexp_replace(lower(btrim("alternative_to")), '[^a-z0-9]+', '-', 'g')) AS normalized_slug
) normalized
WHERE "alternative_to" IS NOT NULL
	AND btrim("alternative_to") <> ''
	AND normalized_slug <> ''
ORDER BY normalized_slug, btrim("alternative_to")
ON CONFLICT ("slug") DO NOTHING;--> statement-breakpoint
INSERT INTO "listing_alternatives" ("listing_id", "alternative_id")
SELECT "listings"."id", "alternatives"."id"
FROM "listings"
JOIN "alternatives" ON "alternatives"."slug" =
	trim(both '-' from regexp_replace(lower(btrim("listings"."alternative_to")), '[^a-z0-9]+', '-', 'g'))
WHERE "listings"."alternative_to" IS NOT NULL
	AND btrim("listings"."alternative_to") <> ''
ON CONFLICT DO NOTHING;--> statement-breakpoint
ALTER TABLE "alternatives" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "listing_alternatives" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON
	"alternatives", "listing_alternatives" FROM "anon", "authenticated";
GRANT SELECT ON "alternatives", "listing_alternatives" TO "anon", "authenticated";--> statement-breakpoint
CREATE POLICY "public_read_alternatives" ON "alternatives"
	FOR SELECT TO "anon", "authenticated" USING (true);
CREATE POLICY "public_read_listing_alternatives" ON "listing_alternatives"
	FOR SELECT TO "anon", "authenticated"
	USING (EXISTS (
		SELECT 1 FROM "listings"
		WHERE "listings"."id" = "listing_alternatives"."listing_id"
			AND "listings"."status" = 'published'
	));--> statement-breakpoint
ALTER TABLE "listings" DROP COLUMN "alternative_to";
