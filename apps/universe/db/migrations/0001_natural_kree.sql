ALTER TABLE "canvas_versions" ADD COLUMN "runtime" jsonb;--> statement-breakpoint
ALTER TABLE "canvas_versions" ADD COLUMN "prototype_css" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "canvas_versions" ADD COLUMN "render_report" jsonb;--> statement-breakpoint
ALTER TABLE "draft_files" ADD COLUMN "module_hash" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "draft_files" ADD COLUMN "imports" jsonb DEFAULT '{"draft":[],"icons":[]}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "draft_files" ADD COLUMN "classes" jsonb DEFAULT '[]'::jsonb NOT NULL;