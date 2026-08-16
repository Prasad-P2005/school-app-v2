CREATE TABLE "content_progress" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"topic_id" uuid,
	"practice_id" uuid,
	"test_id" uuid,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_progress_exactly_one_item_check" CHECK ((CASE WHEN "content_progress"."topic_id" IS NULL THEN 0 ELSE 1 END
       + CASE WHEN "content_progress"."practice_id" IS NULL THEN 0 ELSE 1 END
       + CASE WHEN "content_progress"."test_id" IS NULL THEN 0 ELSE 1 END) = 1)
);
--> statement-breakpoint
ALTER TABLE "content_progress" ADD CONSTRAINT "content_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "content_progress" ADD CONSTRAINT "content_progress_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "content_progress" ADD CONSTRAINT "content_progress_practice_id_practices_id_fk" FOREIGN KEY ("practice_id") REFERENCES "public"."practices"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "content_progress" ADD CONSTRAINT "content_progress_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "content_progress_user_id_idx" ON "content_progress" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "content_progress_user_topic_unique_idx" ON "content_progress" USING btree ("user_id","topic_id");--> statement-breakpoint
CREATE UNIQUE INDEX "content_progress_user_practice_unique_idx" ON "content_progress" USING btree ("user_id","practice_id");--> statement-breakpoint
CREATE UNIQUE INDEX "content_progress_user_test_unique_idx" ON "content_progress" USING btree ("user_id","test_id");