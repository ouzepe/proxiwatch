CREATE TYPE "app"."alert_status" AS ENUM('active', 'closed', 'cancelled');
--> statement-breakpoint
CREATE TYPE "app"."alert_type" AS ENUM('danger', 'missing', 'found');
--> statement-breakpoint
CREATE TYPE "app"."guardian_invite_status" AS ENUM('pending', 'accepted', 'declined');
--> statement-breakpoint
CREATE TYPE "app"."missing_status" AS ENUM('searching', 'found', 'closed');
--> statement-breakpoint
CREATE TYPE "app"."notification_type" AS ENUM('alert_nearby', 'missing_new', 'missing_found', 'guardian_accepted', 'search_extended');
--> statement-breakpoint
CREATE TABLE "app"."alert_positions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"alert_id" uuid NOT NULL,
	"position" "extensions"."geography"(Point,4326) NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."alerts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "app"."alert_status" DEFAULT 'active' NOT NULL,
	"silent" boolean DEFAULT false NOT NULL,
	"position" "extensions"."geography"(Point,4326),
	"address_label" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "app"."guardians" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"guardian_user_id" uuid,
	"name" text NOT NULL,
	"relation" text DEFAULT '' NOT NULL,
	"phone" text,
	"email" text,
	"notify_sms" boolean DEFAULT true NOT NULL,
	"notify_email" boolean DEFAULT false NOT NULL,
	"invite_status" "app"."guardian_invite_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guardians_contact_check" CHECK ("app"."guardians"."phone" IS NOT NULL OR "app"."guardians"."email" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "app"."missing_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reporter_id" uuid NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text,
	"age" integer NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"physical_description" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"extra_info" text,
	"photo_url" text,
	"last_seen_at" timestamp with time zone NOT NULL,
	"last_seen_label" text NOT NULL,
	"last_seen_position" "extensions"."geography"(Point,4326) NOT NULL,
	"search_radius_km" real DEFAULT 2 NOT NULL,
	"status" "app"."missing_status" DEFAULT 'searching' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "missing_reports_age_check" CHECK ("app"."missing_reports"."age" BETWEEN 0 AND 120),
	CONSTRAINT "missing_reports_search_radius_km_check" CHECK ("app"."missing_reports"."search_radius_km" > 0)
);
--> statement-breakpoint
CREATE TABLE "app"."notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "app"."notification_type" NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"target_id" uuid,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."user_positions" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"position" "extensions"."geography"(Point,4326) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"radius_km" smallint DEFAULT 2 NOT NULL,
	"notify_push" boolean DEFAULT true NOT NULL,
	"notify_sms" boolean DEFAULT true NOT NULL,
	"notify_email" boolean DEFAULT false NOT NULL,
	"alert_types" "app"."alert_type"[] DEFAULT '{danger,missing,found}'::app.alert_type[] NOT NULL,
	"silent_sos" boolean DEFAULT false NOT NULL,
	"location_sharing" boolean DEFAULT true NOT NULL,
	"biometric_unlock" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_settings_radius_km_check" CHECK ("app"."user_settings"."radius_km" BETWEEN 1 AND 20)
);
--> statement-breakpoint
CREATE TABLE "app"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"password_hash" text NOT NULL,
	"avatar_url" text,
	"verified" boolean DEFAULT false NOT NULL,
	"terms_accepted_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "app"."alert_positions" ADD CONSTRAINT "alert_positions_alert_id_alerts_id_fk" FOREIGN KEY ("alert_id") REFERENCES "app"."alerts"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."alerts" ADD CONSTRAINT "alerts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."guardians" ADD CONSTRAINT "guardians_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."guardians" ADD CONSTRAINT "guardians_guardian_user_id_users_id_fk" FOREIGN KEY ("guardian_user_id") REFERENCES "app"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."missing_reports" ADD CONSTRAINT "missing_reports_reporter_id_users_id_fk" FOREIGN KEY ("reporter_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."user_positions" ADD CONSTRAINT "user_positions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."user_settings" ADD CONSTRAINT "user_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "alert_positions_alert_id_recorded_at_idx" ON "app"."alert_positions" USING btree ("alert_id","recorded_at");
--> statement-breakpoint
CREATE UNIQUE INDEX "alerts_one_active_per_user" ON "app"."alerts" USING btree ("user_id") WHERE "app"."alerts"."status" = 'active';
--> statement-breakpoint
CREATE INDEX "alerts_user_id_started_at_idx" ON "app"."alerts" USING btree ("user_id","started_at");
--> statement-breakpoint
CREATE INDEX "alerts_active_position_idx" ON "app"."alerts" USING gist ("position") WHERE "app"."alerts"."status" = 'active';
--> statement-breakpoint
CREATE INDEX "alerts_ended_at_idx" ON "app"."alerts" USING btree ("ended_at");
--> statement-breakpoint
CREATE INDEX "guardians_user_id_idx" ON "app"."guardians" USING btree ("user_id");
--> statement-breakpoint
CREATE INDEX "guardians_guardian_user_id_idx" ON "app"."guardians" USING btree ("guardian_user_id");
--> statement-breakpoint
CREATE INDEX "missing_reports_reporter_id_idx" ON "app"."missing_reports" USING btree ("reporter_id");
--> statement-breakpoint
CREATE INDEX "missing_reports_status_created_at_idx" ON "app"."missing_reports" USING btree ("status","created_at");
--> statement-breakpoint
CREATE INDEX "missing_reports_position_idx" ON "app"."missing_reports" USING gist ("last_seen_position");
--> statement-breakpoint
CREATE INDEX "notifications_user_id_created_at_idx" ON "app"."notifications" USING btree ("user_id","created_at");
--> statement-breakpoint
CREATE INDEX "notifications_unread_idx" ON "app"."notifications" USING btree ("user_id") WHERE "app"."notifications"."read_at" IS NULL;
--> statement-breakpoint
CREATE INDEX "user_positions_position_idx" ON "app"."user_positions" USING gist ("position");
--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "app"."users" USING btree (lower("email"));
--> statement-breakpoint
CREATE UNIQUE INDEX "users_phone_unique" ON "app"."users" USING btree ("phone");
