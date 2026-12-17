CREATE TYPE "public"."canvas_status" AS ENUM('in_progress', 'in_review', 'approved');--> statement-breakpoint
ALTER TABLE "canvases" ADD COLUMN "status" "canvas_status" DEFAULT 'in_progress' NOT NULL;