CREATE TABLE "topic_views" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"topic_id" uuid NOT NULL,
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_attempts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"test_id" uuid NOT NULL,
	"score" integer NOT NULL,
	"total" integer NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "test_attempts_score_nonnegative_check" CHECK ("test_attempts"."score" >= 0),
	CONSTRAINT "test_attempts_total_nonnegative_check" CHECK ("test_attempts"."total" >= 0),
	CONSTRAINT "test_attempts_score_le_total_check" CHECK ("test_attempts"."score" <= "test_attempts"."total")
);
--> statement-breakpoint
ALTER TABLE "topic_views" ADD CONSTRAINT "topic_views_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "topic_views" ADD CONSTRAINT "topic_views_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_test_id_tests_id_fk" FOREIGN KEY ("test_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "topic_views_user_viewed_at_idx" ON "topic_views" USING btree ("user_id","viewed_at");--> statement-breakpoint
CREATE INDEX "topic_views_user_topic_viewed_at_idx" ON "topic_views" USING btree ("user_id","topic_id","viewed_at");--> statement-breakpoint
CREATE INDEX "test_attempts_user_id_submitted_at_idx" ON "test_attempts" USING btree ("user_id","submitted_at");