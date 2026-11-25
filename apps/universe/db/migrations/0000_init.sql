CREATE TYPE "public"."space" AS ENUM('app-design', 'marketing-website');--> statement-breakpoint
CREATE TYPE "public"."version_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."via" AS ENUM('app', 'claude');--> statement-breakpoint
CREATE TABLE "activity" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "activity_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"canvas_id" uuid,
	"actor_id" text NOT NULL,
	"via" "via" NOT NULL,
	"client_id" text,
	"action" text NOT NULL,
	"subject_type" text NOT NULL,
	"subject_id" text NOT NULL,
	"before" jsonb,
	"after" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "canvas_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"canvas_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"status" "version_status" DEFAULT 'draft' NOT NULL,
	"system" text NOT NULL,
	"system_version" text,
	"files" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"structure" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"published_at" timestamp with time zone,
	"published_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "canvas_versions_number_positive" CHECK ("canvas_versions"."number" > 0),
	CONSTRAINT "canvas_versions_published_complete" CHECK (("canvas_versions"."status" = 'draft') or ("canvas_versions"."published_at" is not null and "canvas_versions"."published_by" is not null and "canvas_versions"."system_version" is not null))
);
--> statement-breakpoint
CREATE TABLE "canvases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"space" "space" DEFAULT 'app-design' NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"area" text,
	"assignee_id" text,
	"links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_by" text NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "canvases_title_present" CHECK (length(trim("canvases"."title")) > 0)
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"canvas_id" uuid NOT NULL,
	"version_id" uuid NOT NULL,
	"frame_key" text NOT NULL,
	"parent_id" uuid,
	"author_id" text NOT NULL,
	"via" "via" NOT NULL,
	"body" text NOT NULL,
	"x" real,
	"y" real,
	"resolved_at" timestamp with time zone,
	"resolved_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comments_body_present" CHECK (length(trim("comments"."body")) > 0),
	CONSTRAINT "comments_pin_in_frame" CHECK (("comments"."x" is null and "comments"."y" is null) or ("comments"."x" between 0 and 1 and "comments"."y" between 0 and 1))
);
--> statement-breakpoint
CREATE TABLE "draft_files" (
	"version_id" uuid NOT NULL,
	"path" text NOT NULL,
	"content_hash" text NOT NULL,
	"size" integer NOT NULL,
	"updated_by" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "draft_files_version_id_path_pk" PRIMARY KEY("version_id","path")
);
--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_canvas_id_canvases_id_fk" FOREIGN KEY ("canvas_id") REFERENCES "public"."canvases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "canvas_versions" ADD CONSTRAINT "canvas_versions_canvas_id_canvases_id_fk" FOREIGN KEY ("canvas_id") REFERENCES "public"."canvases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_canvas_id_canvases_id_fk" FOREIGN KEY ("canvas_id") REFERENCES "public"."canvases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_version_id_canvas_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."canvas_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_comments_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."comments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_files" ADD CONSTRAINT "draft_files_version_id_canvas_versions_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."canvas_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_canvas_idx" ON "activity" USING btree ("canvas_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "canvas_versions_number_key" ON "canvas_versions" USING btree ("canvas_id","number");--> statement-breakpoint
CREATE UNIQUE INDEX "canvas_versions_one_draft_key" ON "canvas_versions" USING btree ("canvas_id") WHERE "canvas_versions"."status" = 'draft';--> statement-breakpoint
CREATE INDEX "canvases_space_updated_idx" ON "canvases" USING btree ("space","updated_at");--> statement-breakpoint
CREATE INDEX "comments_version_frame_idx" ON "comments" USING btree ("version_id","frame_key");--> statement-breakpoint
CREATE INDEX "comments_parent_idx" ON "comments" USING btree ("parent_id");