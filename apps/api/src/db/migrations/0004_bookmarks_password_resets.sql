-- « Je l'ai vue » : notification envoyée à l'auteur d'une annonce de disparition.
ALTER TYPE "app"."notification_type" ADD VALUE IF NOT EXISTS 'missing_seen';--> statement-breakpoint
-- Actualités enregistrées par utilisateur.
CREATE TABLE "app"."news_bookmarks" (
	"user_id" uuid NOT NULL,
	"news_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "news_bookmarks_user_id_news_id_pk" PRIMARY KEY("user_id","news_id")
);
--> statement-breakpoint
ALTER TABLE "app"."news_bookmarks" ADD CONSTRAINT "news_bookmarks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."news_bookmarks" ADD CONSTRAINT "news_bookmarks_news_id_news_id_fk" FOREIGN KEY ("news_id") REFERENCES "app"."news"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
-- Codes « Mot de passe oublié ».
CREATE TABLE "app"."password_resets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code_hash" text NOT NULL,
	"attempts" smallint DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "app"."password_resets" ADD CONSTRAINT "password_resets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "password_resets_user_id_idx" ON "app"."password_resets" USING btree ("user_id");
