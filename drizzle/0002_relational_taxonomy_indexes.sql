CREATE TABLE IF NOT EXISTS "authors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "listing_categories" (
	"listing_id" uuid NOT NULL,
	"category_id" uuid NOT NULL,
	PRIMARY KEY("listing_id", "category_id")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "listing_tags" (
	"listing_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	PRIMARY KEY("listing_id", "tag_id")
);
--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN IF NOT EXISTS "author_id" uuid;
--> statement-breakpoint
INSERT INTO "authors" ("name", "slug")
VALUES ('Admin', 'admin')
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
UPDATE "listings"
SET "author_id" = (SELECT "id" FROM "authors" WHERE "slug" = 'admin')
WHERE "author_id" IS NULL;
--> statement-breakpoint
DO $$
BEGIN
	IF EXISTS (
		SELECT 1 FROM information_schema.columns
		WHERE table_schema = 'public' AND table_name = 'listings' AND column_name = 'category'
	) THEN
		EXECUTE $migration$
			INSERT INTO categories (name, slug)
			SELECT DISTINCT category,
				trim(both '-' from regexp_replace(lower(category), '[^a-z0-9]+', '-', 'g'))
			FROM listings
			WHERE category IS NOT NULL AND btrim(category) <> ''
			ON CONFLICT (slug) DO NOTHING
		$migration$;
		EXECUTE $migration$
			INSERT INTO listing_categories (listing_id, category_id)
			SELECT listings.id, categories.id
			FROM listings
			JOIN categories ON categories.slug =
				trim(both '-' from regexp_replace(lower(listings.category), '[^a-z0-9]+', '-', 'g'))
			ON CONFLICT DO NOTHING
		$migration$;
	END IF;
END $$;
--> statement-breakpoint
DO $$
BEGIN
	IF EXISTS (
		SELECT 1 FROM information_schema.columns
		WHERE table_schema = 'public' AND table_name = 'listings' AND column_name = 'tags'
	) THEN
		EXECUTE $migration$
			INSERT INTO tags (name, slug)
			SELECT DISTINCT source_tag,
				trim(both '-' from regexp_replace(lower(source_tag), '[^a-z0-9]+', '-', 'g'))
			FROM listings CROSS JOIN LATERAL unnest(listings.tags) AS source_tag
			WHERE btrim(source_tag) <> ''
			ON CONFLICT (slug) DO NOTHING
		$migration$;
		EXECUTE $migration$
			INSERT INTO listing_tags (listing_id, tag_id)
			SELECT listings.id, tags.id
			FROM listings
			CROSS JOIN LATERAL unnest(listings.tags) AS source_tag
			JOIN tags ON tags.slug =
				trim(both '-' from regexp_replace(lower(source_tag), '[^a-z0-9]+', '-', 'g'))
			ON CONFLICT DO NOTHING
		$migration$;
	END IF;
END $$;
--> statement-breakpoint
INSERT INTO "categories" ("name", "slug") VALUES
	('AI & Machine Learning', 'ai-ml'),
	('Analytics', 'analytics'),
	('Automation', 'automation'),
	('Communication', 'communication'),
	('Content & CMS', 'content-cms'),
	('Databases', 'databases'),
	('Developer Tools', 'developer-tools'),
	('DevOps & Infrastructure', 'devops-infrastructure'),
	('Design', 'design'),
	('Education', 'education'),
	('Finance', 'finance'),
	('Media', 'media'),
	('Monitoring', 'monitoring'),
	('Productivity', 'productivity'),
	('Security', 'security'),
	('Other', 'other')
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name";
--> statement-breakpoint
WITH mapping(category_slug, tag_slugs) AS (VALUES
	('ai-ml', ARRAY['ai','llm','rag','machine-learning','ocr']::text[]),
	('analytics', ARRAY['analytics','business-intelligence']::text[]),
	('automation', ARRAY['automation','workflow','low-code','no-code']::text[]),
	('communication', ARRAY['communication','chat','email','messaging']::text[]),
	('content-cms', ARRAY['cms','blogging','content-management']::text[]),
	('databases', ARRAY['database','postgresql','mysql','sqlite','clickhouse','baas']::text[]),
	('developer-tools', ARRAY['developer-tools','cli','api','sdk','framework']::text[]),
	('devops-infrastructure', ARRAY['devops','docker','kubernetes','gitops','infrastructure','paas']::text[]),
	('design', ARRAY['design','ui','ux']::text[]),
	('media', ARRAY['media','video','audio','image','pdf']::text[]),
	('monitoring', ARRAY['monitoring','uptime','observability']::text[]),
	('productivity', ARRAY['productivity','collaboration','knowledge-base','notes']::text[]),
	('security', ARRAY['security','authentication','authorization']::text[])
)
INSERT INTO "listing_categories" ("listing_id", "category_id")
SELECT DISTINCT listing_tags.listing_id, categories.id
FROM mapping
JOIN categories ON categories.slug = mapping.category_slug
JOIN tags ON tags.slug = ANY(mapping.tag_slugs)
JOIN listing_tags ON listing_tags.tag_id = tags.id
ON CONFLICT DO NOTHING;
--> statement-breakpoint
DELETE FROM "listing_categories"
USING "categories"
WHERE "listing_categories"."category_id" = "categories"."id"
	AND "categories"."slug" IN ('open-source', 'free-saas', 'ai-models');
--> statement-breakpoint
INSERT INTO "listing_categories" ("listing_id", "category_id")
SELECT listings.id, categories.id
FROM listings
JOIN categories ON categories.slug = 'other'
WHERE NOT EXISTS (
	SELECT 1 FROM listing_categories
	WHERE listing_categories.listing_id = listings.id
)
ON CONFLICT DO NOTHING;
--> statement-breakpoint
DELETE FROM "categories"
WHERE "slug" IN ('open-source', 'free-saas', 'ai-models')
	AND NOT EXISTS (
		SELECT 1 FROM listing_categories
		WHERE listing_categories.category_id = categories.id
	);
--> statement-breakpoint
ALTER TABLE "listings" ALTER COLUMN "author_id" SET NOT NULL;
--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_author_id_authors_id_fk') THEN
		ALTER TABLE listings ADD CONSTRAINT listings_author_id_authors_id_fk
		FOREIGN KEY (author_id) REFERENCES authors(id);
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listing_categories_listing_id_listings_id_fk') THEN
		ALTER TABLE listing_categories ADD CONSTRAINT listing_categories_listing_id_listings_id_fk
		FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE;
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listing_categories_category_id_categories_id_fk') THEN
		ALTER TABLE listing_categories ADD CONSTRAINT listing_categories_category_id_categories_id_fk
		FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE;
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listing_tags_listing_id_listings_id_fk') THEN
		ALTER TABLE listing_tags ADD CONSTRAINT listing_tags_listing_id_listings_id_fk
		FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE;
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listing_tags_tag_id_tags_id_fk') THEN
		ALTER TABLE listing_tags ADD CONSTRAINT listing_tags_tag_id_tags_id_fk
		FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE;
	END IF;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "listing_categories_category_id_idx" ON "listing_categories" ("category_id");
CREATE INDEX IF NOT EXISTS "listing_tags_tag_id_idx" ON "listing_tags" ("tag_id");
CREATE INDEX IF NOT EXISTS "listings_author_id_idx" ON "listings" ("author_id");
CREATE INDEX IF NOT EXISTS "listings_published_created_at_idx" ON "listings" ("created_at") WHERE "status" = 'published';
CREATE INDEX IF NOT EXISTS "listings_published_stars_idx" ON "listings" ("stars_count") WHERE "status" = 'published';
CREATE INDEX IF NOT EXISTS "listings_published_visits_idx" ON "listings" ("visit_count") WHERE "status" = 'published';
--> statement-breakpoint
DROP INDEX IF EXISTS "alternative_to_trgm_idx";
DROP INDEX IF EXISTS "tags_trgm_idx";
ALTER TABLE "listings" DROP COLUMN IF EXISTS "category";
ALTER TABLE "listings" DROP COLUMN IF EXISTS "tags";
--> statement-breakpoint
ALTER TABLE "authors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "tags" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "listing_categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "listing_tags" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "listings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "submissions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON
	"authors", "categories", "tags", "listing_categories", "listing_tags", "listings"
	FROM "anon", "authenticated";
GRANT SELECT ON "authors", "categories", "tags", "listing_categories", "listing_tags", "listings"
	TO "anon", "authenticated";
REVOKE ALL ON "submissions" FROM "anon", "authenticated";
REVOKE ALL ON "contact_messages" FROM "anon", "authenticated";
REVOKE ALL ON SEQUENCE "contact_messages_id_seq" FROM "anon", "authenticated";
--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'public_read_published_listings') THEN
		CREATE POLICY public_read_published_listings ON listings FOR SELECT TO anon, authenticated
		USING (status = 'published');
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'public_read_authors') THEN
		CREATE POLICY public_read_authors ON authors FOR SELECT TO anon, authenticated USING (true);
		CREATE POLICY public_read_categories ON categories FOR SELECT TO anon, authenticated USING (true);
		CREATE POLICY public_read_tags ON tags FOR SELECT TO anon, authenticated USING (true);
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'public_read_listing_categories') THEN
		CREATE POLICY public_read_listing_categories ON listing_categories FOR SELECT TO anon, authenticated
		USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_id AND listings.status = 'published'));
		CREATE POLICY public_read_listing_tags ON listing_tags FOR SELECT TO anon, authenticated
		USING (EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_id AND listings.status = 'published'));
	END IF;
END $$;
--> statement-breakpoint
ALTER FUNCTION "public"."array_to_string_immutable"(text[], text)
SET search_path = pg_catalog;
--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_status_check') THEN
		ALTER TABLE listings ADD CONSTRAINT listings_status_check CHECK (status IN ('draft', 'published'));
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'listings_source_check') THEN
		ALTER TABLE listings ADD CONSTRAINT listings_source_check CHECK (source IN ('admin', 'mcp', 'public'));
	END IF;
	IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'submissions_status_check') THEN
		ALTER TABLE submissions ADD CONSTRAINT submissions_status_check CHECK (status IN ('pending', 'approved', 'rejected'));
	END IF;
END $$;
