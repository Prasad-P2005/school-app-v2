CREATE TABLE "lesson_steps" (
	"id" uuid PRIMARY KEY NOT NULL,
	"topic_id" uuid NOT NULL,
	"kind" varchar(16) NOT NULL,
	"prompt_en" text NOT NULL,
	"prompt_mr" text,
	"hint_en" text,
	"hint_mr" text,
	"answer_en" text,
	"answer_mr" text,
	"glyph" text,
	"image_url" text,
	"image_public_id" text,
	"order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "lesson_steps_order_positive_check" CHECK ("lesson_steps"."order" > 0),
	CONSTRAINT "lesson_steps_kind_check" CHECK ("lesson_steps"."kind" in ('intro', 'tap', 'sum', 'quiz'))
);
--> statement-breakpoint
CREATE TABLE "lesson_step_items" (
	"id" uuid PRIMARY KEY NOT NULL,
	"step_id" uuid NOT NULL,
	"glyph" text,
	"image_url" text,
	"image_public_id" text,
	"label_en" text NOT NULL,
	"label_mr" text,
	"group_index" integer DEFAULT 1 NOT NULL,
	"is_correct" boolean DEFAULT false NOT NULL,
	"order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "lesson_step_items_order_positive_check" CHECK ("lesson_step_items"."order" > 0),
	CONSTRAINT "lesson_step_items_group_check" CHECK ("lesson_step_items"."group_index" in (1, 2))
);
--> statement-breakpoint
ALTER TABLE "lesson_steps" ADD CONSTRAINT "lesson_steps_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "lesson_step_items" ADD CONSTRAINT "lesson_step_items_step_id_lesson_steps_id_fk" FOREIGN KEY ("step_id") REFERENCES "public"."lesson_steps"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "lesson_steps_topic_id_idx" ON "lesson_steps" USING btree ("topic_id");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_steps_topic_id_order_unique_idx" ON "lesson_steps" USING btree ("topic_id","order");--> statement-breakpoint
CREATE INDEX "lesson_step_items_step_id_idx" ON "lesson_step_items" USING btree ("step_id");--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_step_items_step_id_order_unique_idx" ON "lesson_step_items" USING btree ("step_id","order");