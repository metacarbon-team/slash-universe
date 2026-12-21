ALTER TABLE "canvas_presence" ADD COLUMN "tab" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "canvas_presence" DROP CONSTRAINT "canvas_presence_canvas_id_user_id_pk";--> statement-breakpoint
ALTER TABLE "canvas_presence" ADD CONSTRAINT "canvas_presence_canvas_id_user_id_tab_pk" PRIMARY KEY("canvas_id","user_id","tab");
