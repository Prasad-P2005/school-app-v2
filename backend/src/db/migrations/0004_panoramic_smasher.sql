DROP INDEX "topic_images_topic_id_display_order_unique_idx";--> statement-breakpoint
DROP INDEX "activities_topic_id_order_unique_idx";--> statement-breakpoint
DROP INDEX "lesson_steps_topic_id_order_unique_idx";--> statement-breakpoint
DROP INDEX "lesson_step_items_step_id_order_unique_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "topic_images_topic_id_display_order_unique_idx" ON "topic_images" USING btree ("topic_id","display_order") WHERE "topic_images"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "activities_topic_id_order_unique_idx" ON "activities" USING btree ("topic_id","order") WHERE "activities"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_steps_topic_id_order_unique_idx" ON "lesson_steps" USING btree ("topic_id","order") WHERE "lesson_steps"."deleted_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_step_items_step_id_order_unique_idx" ON "lesson_step_items" USING btree ("step_id","order") WHERE "lesson_step_items"."deleted_at" IS NULL;