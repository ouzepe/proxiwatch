-- Gardiens : l'e-mail devient obligatoire (invitation et alertes envoyées par e-mail).
-- Les gardiens existants sans e-mail sont supprimés : ils ne pourraient pas être invités.
DELETE FROM "app"."guardians" WHERE "email" IS NULL;--> statement-breakpoint
ALTER TABLE "app"."guardians" DROP CONSTRAINT IF EXISTS "guardians_contact_check";--> statement-breakpoint
ALTER TABLE "app"."guardians" ALTER COLUMN "email" SET NOT NULL;--> statement-breakpoint
-- Actualités locales.
CREATE TYPE "app"."news_category" AS ENUM('security', 'traffic', 'event', 'weather', 'community');--> statement-breakpoint
CREATE TABLE "app"."news" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid,
	"category" "app"."news_category" NOT NULL,
	"title" text NOT NULL,
	"summary" text,
	"source" text NOT NULL,
	"period_label" text,
	"position" "extensions"."geography"(Point,4326),
	"photo_url" text,
	"featured" boolean DEFAULT false NOT NULL,
	"is_warning" boolean DEFAULT false NOT NULL,
	"anonymous" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "news_title_length_check" CHECK (char_length("app"."news"."title") BETWEEN 3 AND 160)
);
--> statement-breakpoint
ALTER TABLE "app"."news" ADD CONSTRAINT "news_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "app"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "news_published_at_idx" ON "app"."news" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "news_position_idx" ON "app"."news" USING gist ("position");
