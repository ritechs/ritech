CREATE TABLE "conference_editors" (
	"conference_id" uuid,
	"user_id" text,
	"assigned_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "conference_editors_pkey" PRIMARY KEY("conference_id","user_id")
);
--> statement-breakpoint
CREATE INDEX "conference_editors_user_idx" ON "conference_editors" ("user_id");--> statement-breakpoint
ALTER TABLE "conference_editors" ADD CONSTRAINT "conference_editors_conference_id_conferences_id_fkey" FOREIGN KEY ("conference_id") REFERENCES "conferences"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conference_editors" ADD CONSTRAINT "conference_editors_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "conference_editors" ADD CONSTRAINT "conference_editors_assigned_by_user_id_fkey" FOREIGN KEY ("assigned_by") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "conferences" DROP CONSTRAINT "conferences_dates_check", ADD CONSTRAINT "conferences_dates_check" CHECK ("end_date" IS NULL OR "start_date" IS NULL OR "end_date" >= "start_date");--> statement-breakpoint
ALTER TABLE "events" DROP CONSTRAINT "events_capacity_check", ADD CONSTRAINT "events_capacity_check" CHECK ("capacity" IS NULL OR "capacity" > 0);--> statement-breakpoint
ALTER TABLE "registrations" DROP CONSTRAINT "registrations_target_check", ADD CONSTRAINT "registrations_target_check" CHECK (num_nonnulls("event_id", "conference_id") = 1);--> statement-breakpoint
ALTER TABLE "gallery_items" DROP CONSTRAINT "gallery_items_source_check", ADD CONSTRAINT "gallery_items_source_check" CHECK ("media_id" IS NOT NULL OR "legacy_path" IS NOT NULL);