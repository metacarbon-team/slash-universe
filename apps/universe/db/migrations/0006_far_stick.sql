CREATE TABLE "canvas_presence" (
	"canvas_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"page" text,
	"idle" boolean DEFAULT false NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "canvas_presence_canvas_id_user_id_pk" PRIMARY KEY("canvas_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "canvas_presence" ADD CONSTRAINT "canvas_presence_canvas_id_canvases_id_fk" FOREIGN KEY ("canvas_id") REFERENCES "public"."canvases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "canvas_presence_seen_idx" ON "canvas_presence" USING btree ("last_seen_at");