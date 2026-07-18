CREATE TABLE "parent_details" (
	"user_id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"relationship" text NOT NULL,
	"email" text NOT NULL,
	"mobile" text NOT NULL,
	"alt_contact" text,
	"otp_code_hash" text,
	"otp_salt" text,
	"otp_expires_at" timestamp with time zone,
	"otp_attempts" integer DEFAULT 0 NOT NULL,
	"otp_last_sent_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "full_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "dob" date;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "gender" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "school_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "section" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "roll_number" text;--> statement-breakpoint
ALTER TABLE "parent_details" ADD CONSTRAINT "parent_details_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE cascade;