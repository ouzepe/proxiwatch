-- PostGIS dans le schéma `extensions` (convention Supabase).
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;
--> statement-breakpoint
-- Schéma applicatif, non exposé par l'API REST automatique de Supabase.
CREATE SCHEMA IF NOT EXISTS app;
--> statement-breakpoint
REVOKE ALL ON SCHEMA app FROM anon, authenticated;
