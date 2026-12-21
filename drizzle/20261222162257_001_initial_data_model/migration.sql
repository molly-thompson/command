CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "activity_log" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"actor_user_id" text,
	"oauth_client_id" text,
	"event_type" text NOT NULL,
	"operation" text NOT NULL,
	"resource_type" text,
	"resource_id" uuid,
	"status" text,
	"duration_ms" integer,
	"change_kind" text,
	"before_state" jsonb,
	"after_state" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "activity_log_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "activity_log_duration_ms_check" CHECK ("duration_ms" is null or "duration_ms" >= 0),
	CONSTRAINT "activity_log_status_check" CHECK ("status" is null or "status" in ('success', 'denied', 'error'))
);
--> statement-breakpoint
CREATE TABLE "note" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"parent_id" uuid,
	"title" text NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"tags" jsonb DEFAULT '[]' NOT NULL,
	"pinned" boolean DEFAULT false NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	"source_url" text,
	"hidden_from_agents" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"search_vector" tsvector GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(content, '')), 'B')) STORED,
	CONSTRAINT "note_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "note_parent_id_not_self" CHECK ("parent_id" is null or "parent_id" <> "id")
);
--> statement-breakpoint
CREATE TABLE "note_skill" (
	"workspace_id" uuid,
	"note_id" uuid,
	"skill_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "note_skill_pk" PRIMARY KEY("workspace_id","note_id","skill_id")
);
--> statement-breakpoint
CREATE TABLE "note_task" (
	"workspace_id" uuid,
	"note_id" uuid,
	"task_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "note_task_pk" PRIMARY KEY("workspace_id","note_id","task_id")
);
--> statement-breakpoint
CREATE TABLE "project" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"parent_id" uuid,
	"name" text NOT NULL,
	"code" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"search_vector" tsvector GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce(name, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B')) STORED,
	CONSTRAINT "project_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "project_parent_id_not_self" CHECK ("parent_id" is null or "parent_id" <> "id")
);
--> statement-breakpoint
CREATE TABLE "project_note" (
	"workspace_id" uuid,
	"project_id" uuid,
	"note_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_note_pk" PRIMARY KEY("workspace_id","project_id","note_id")
);
--> statement-breakpoint
CREATE TABLE "project_skill" (
	"workspace_id" uuid,
	"project_id" uuid,
	"skill_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_skill_pk" PRIMARY KEY("workspace_id","project_id","skill_id")
);
--> statement-breakpoint
CREATE TABLE "project_task" (
	"workspace_id" uuid,
	"project_id" uuid,
	"task_id" uuid,
	"rank" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_task_pk" PRIMARY KEY("workspace_id","project_id","task_id")
);
--> statement-breakpoint
CREATE TABLE "skill" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"parent_id" uuid,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"tags" jsonb DEFAULT '[]' NOT NULL,
	"archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"search_vector" tsvector GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce(name, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B') || setweight(to_tsvector('english', coalesce(content, '')), 'C')) STORED,
	CONSTRAINT "skill_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "skill_workspace_id_name_unique" UNIQUE("workspace_id","name"),
	CONSTRAINT "skill_parent_id_not_self" CHECK ("parent_id" is null or "parent_id" <> "id")
);
--> statement-breakpoint
CREATE TABLE "task" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"parent_id" uuid,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status_option_id" uuid NOT NULL,
	"priority_option_id" uuid,
	"due_date" date,
	"plan_granularity" text,
	"plan_date" date,
	"plan_slot_start" timestamp,
	"estimate_minutes" integer,
	"tags" jsonb DEFAULT '[]' NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"search_vector" tsvector GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B')) STORED,
	CONSTRAINT "task_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "task_parent_id_not_self" CHECK ("parent_id" is null or "parent_id" <> "id"),
	CONSTRAINT "task_plan_granularity_check" CHECK ("plan_granularity" is null or "plan_granularity" in ('week', 'day', 'slot')),
	CONSTRAINT "task_estimate_minutes_positive" CHECK ("estimate_minutes" is null or "estimate_minutes" > 0),
	CONSTRAINT "task_plan_shape_check" CHECK ((
        ("plan_granularity" is null and "plan_date" is null and "plan_slot_start" is null)
        or ("plan_granularity" = 'week' and "plan_date" is not null and "plan_slot_start" is null)
        or ("plan_granularity" = 'day' and "plan_date" is not null and "plan_slot_start" is null)
        or ("plan_granularity" = 'slot' and "plan_date" is null and "plan_slot_start" is not null)
      )),
	CONSTRAINT "task_plan_week_is_monday_check" CHECK ("plan_granularity" is distinct from 'week' or extract(isodow from "plan_date") = 1)
);
--> statement-breakpoint
CREATE TABLE "task_skill" (
	"workspace_id" uuid,
	"task_id" uuid,
	"skill_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "task_skill_pk" PRIMARY KEY("workspace_id","task_id","skill_id")
);
--> statement-breakpoint
CREATE TABLE "time_block" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"type_id" uuid NOT NULL,
	"start_at" timestamp NOT NULL,
	"end_at" timestamp NOT NULL,
	"hidden_from_agents" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "time_block_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "time_block_start_at_end_at_check" CHECK ("start_at" is not null and "end_at" is not null and "end_at" > "start_at")
);
--> statement-breakpoint
CREATE TABLE "workspace" (
	"id" uuid PRIMARY KEY,
	"owner_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workspace_settings" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL CONSTRAINT "workspace_settings_workspace_id_unique" UNIQUE,
	"timezone" text NOT NULL,
	"daily_capacity_minutes" integer DEFAULT 420 NOT NULL,
	"working_days_per_week" numeric(2,1) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workspace_settings_daily_capacity_minutes_range" CHECK ("daily_capacity_minutes" between 0 and 1440),
	CONSTRAINT "workspace_settings_working_days_per_week_range" CHECK ("working_days_per_week" between 0 and 7),
	CONSTRAINT "workspace_settings_working_days_per_week_half_days" CHECK (mod("working_days_per_week" * 2, 1) = 0)
);
--> statement-breakpoint
CREATE TABLE "workspace_task_priority" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"underlying_priority" text NOT NULL,
	"position" integer NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	CONSTRAINT "workspace_task_priority_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "workspace_task_priority_underlying_priority_check" CHECK ("underlying_priority" in ('low', 'medium', 'high')),
	CONSTRAINT "workspace_task_priority_position_check" CHECK ("position" >= 0)
);
--> statement-breakpoint
CREATE TABLE "workspace_task_status" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"underlying_status" text NOT NULL,
	"position" integer NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	CONSTRAINT "workspace_task_status_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "workspace_task_status_underlying_status_check" CHECK ("underlying_status" in ('backlog', 'todo', 'in progress', 'done', 'cancelled')),
	CONSTRAINT "workspace_task_status_position_check" CHECK ("position" >= 0)
);
--> statement-breakpoint
CREATE TABLE "workspace_time_block_type" (
	"id" uuid PRIMARY KEY,
	"workspace_id" uuid NOT NULL,
	"name" text NOT NULL,
	"color" text NOT NULL,
	"counts_as_work" boolean NOT NULL,
	"position" integer NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	CONSTRAINT "workspace_time_block_type_workspace_id_id_unique" UNIQUE("workspace_id","id"),
	CONSTRAINT "workspace_time_block_type_position_check" CHECK ("position" >= 0)
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
CREATE INDEX "activity_log_workspace_resource_created_at_idx" ON "activity_log" ("workspace_id","resource_type","resource_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "activity_log_operation_idx" ON "activity_log" ("operation");--> statement-breakpoint
CREATE INDEX "activity_log_workspace_created_at_idx" ON "activity_log" ("workspace_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "activity_log_actor_user_id_created_at_idx" ON "activity_log" ("actor_user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "note_workspace_id_parent_id_idx" ON "note" ("workspace_id","parent_id");--> statement-breakpoint
CREATE INDEX "note_workspace_id_updated_at_idx" ON "note" ("workspace_id","updated_at");--> statement-breakpoint
CREATE INDEX "note_workspace_id_deleted_at_idx" ON "note" ("workspace_id","deleted_at");--> statement-breakpoint
CREATE INDEX "note_tags_idx" ON "note" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "note_search_vector_idx" ON "note" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "note_skill_skill_id_note_id_idx" ON "note_skill" ("workspace_id","skill_id","note_id");--> statement-breakpoint
CREATE INDEX "note_task_task_id_note_id_idx" ON "note_task" ("workspace_id","task_id","note_id");--> statement-breakpoint
CREATE INDEX "project_workspace_id_deleted_at_idx" ON "project" ("workspace_id","deleted_at");--> statement-breakpoint
CREATE INDEX "project_workspace_id_parent_id_idx" ON "project" ("workspace_id","parent_id");--> statement-breakpoint
CREATE INDEX "project_search_vector_idx" ON "project" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "project_note_note_id_project_id_idx" ON "project_note" ("workspace_id","note_id","project_id");--> statement-breakpoint
CREATE INDEX "project_skill_skill_id_project_id_idx" ON "project_skill" ("workspace_id","skill_id","project_id");--> statement-breakpoint
CREATE INDEX "project_task_task_id_project_id_idx" ON "project_task" ("workspace_id","task_id","project_id");--> statement-breakpoint
CREATE INDEX "project_task_workspace_id_project_id_rank_idx" ON "project_task" ("workspace_id","project_id","rank");--> statement-breakpoint
CREATE INDEX "skill_workspace_id_parent_id_idx" ON "skill" ("workspace_id","parent_id");--> statement-breakpoint
CREATE INDEX "skill_workspace_id_deleted_at_idx" ON "skill" ("workspace_id","deleted_at");--> statement-breakpoint
CREATE INDEX "skill_tags_idx" ON "skill" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "skill_search_vector_idx" ON "skill" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "task_workspace_id_deleted_at_idx" ON "task" ("workspace_id","deleted_at");--> statement-breakpoint
CREATE INDEX "task_workspace_id_status_option_id_idx" ON "task" ("workspace_id","status_option_id");--> statement-breakpoint
CREATE INDEX "task_workspace_id_priority_option_id_idx" ON "task" ("workspace_id","priority_option_id");--> statement-breakpoint
CREATE INDEX "task_workspace_id_parent_id_idx" ON "task" ("workspace_id","parent_id");--> statement-breakpoint
CREATE INDEX "task_workspace_id_plan_granularity_plan_date_idx" ON "task" ("workspace_id","plan_granularity","plan_date");--> statement-breakpoint
CREATE INDEX "task_workspace_id_due_date_idx" ON "task" ("workspace_id","due_date");--> statement-breakpoint
CREATE INDEX "task_tags_idx" ON "task" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "task_search_vector_idx" ON "task" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "task_skill_skill_id_task_id_idx" ON "task_skill" ("workspace_id","skill_id","task_id");--> statement-breakpoint
CREATE INDEX "time_block_workspace_id_start_at_idx" ON "time_block" ("workspace_id","start_at");--> statement-breakpoint
CREATE INDEX "time_block_workspace_id_end_at_idx" ON "time_block" ("workspace_id","end_at");--> statement-breakpoint
CREATE INDEX "time_block_workspace_id_deleted_at_idx" ON "time_block" ("workspace_id","deleted_at");--> statement-breakpoint
CREATE INDEX "time_block_workspace_id_type_id_idx" ON "time_block" ("workspace_id","type_id");--> statement-breakpoint
CREATE INDEX "workspace_owner_id_idx" ON "workspace" ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_task_priority_workspace_id_name_unique" ON "workspace_task_priority" ("workspace_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_task_priority_workspace_id_default_unique" ON "workspace_task_priority" ("workspace_id") WHERE "is_default";--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_task_status_workspace_id_name_unique" ON "workspace_task_status" ("workspace_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_task_status_workspace_id_default_unique" ON "workspace_task_status" ("workspace_id") WHERE "is_default";--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_time_block_type_workspace_id_name_unique" ON "workspace_time_block_type" ("workspace_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "workspace_time_block_type_workspace_id_default_unique" ON "workspace_time_block_type" ("workspace_id") WHERE "is_default";--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_actor_user_id_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "note" ADD CONSTRAINT "note_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note" ADD CONSTRAINT "note_parent_fk" FOREIGN KEY ("workspace_id","parent_id") REFERENCES "note"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "note_skill" ADD CONSTRAINT "note_skill_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_skill" ADD CONSTRAINT "note_skill_note_fk" FOREIGN KEY ("workspace_id","note_id") REFERENCES "note"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_skill" ADD CONSTRAINT "note_skill_skill_fk" FOREIGN KEY ("workspace_id","skill_id") REFERENCES "skill"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_task" ADD CONSTRAINT "note_task_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_task" ADD CONSTRAINT "note_task_note_fk" FOREIGN KEY ("workspace_id","note_id") REFERENCES "note"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "note_task" ADD CONSTRAINT "note_task_task_fk" FOREIGN KEY ("workspace_id","task_id") REFERENCES "task"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project" ADD CONSTRAINT "project_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project" ADD CONSTRAINT "project_parent_fk" FOREIGN KEY ("workspace_id","parent_id") REFERENCES "project"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "project_note" ADD CONSTRAINT "project_note_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_note" ADD CONSTRAINT "project_note_project_fk" FOREIGN KEY ("workspace_id","project_id") REFERENCES "project"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_note" ADD CONSTRAINT "project_note_note_fk" FOREIGN KEY ("workspace_id","note_id") REFERENCES "note"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_skill" ADD CONSTRAINT "project_skill_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_skill" ADD CONSTRAINT "project_skill_project_fk" FOREIGN KEY ("workspace_id","project_id") REFERENCES "project"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_skill" ADD CONSTRAINT "project_skill_skill_fk" FOREIGN KEY ("workspace_id","skill_id") REFERENCES "skill"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_task" ADD CONSTRAINT "project_task_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_task" ADD CONSTRAINT "project_task_project_fk" FOREIGN KEY ("workspace_id","project_id") REFERENCES "project"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "project_task" ADD CONSTRAINT "project_task_task_fk" FOREIGN KEY ("workspace_id","task_id") REFERENCES "task"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "skill" ADD CONSTRAINT "skill_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "skill" ADD CONSTRAINT "skill_parent_fk" FOREIGN KEY ("workspace_id","parent_id") REFERENCES "skill"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_status_option_fk" FOREIGN KEY ("workspace_id","status_option_id") REFERENCES "workspace_task_status"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_priority_option_fk" FOREIGN KEY ("workspace_id","priority_option_id") REFERENCES "workspace_task_priority"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "task" ADD CONSTRAINT "task_parent_fk" FOREIGN KEY ("workspace_id","parent_id") REFERENCES "task"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "task_skill" ADD CONSTRAINT "task_skill_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "task_skill" ADD CONSTRAINT "task_skill_task_fk" FOREIGN KEY ("workspace_id","task_id") REFERENCES "task"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "task_skill" ADD CONSTRAINT "task_skill_skill_fk" FOREIGN KEY ("workspace_id","skill_id") REFERENCES "skill"("workspace_id","id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "time_block" ADD CONSTRAINT "time_block_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "time_block" ADD CONSTRAINT "time_block_type_fk" FOREIGN KEY ("workspace_id","type_id") REFERENCES "workspace_time_block_type"("workspace_id","id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "workspace" ADD CONSTRAINT "workspace_owner_id_user_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workspace_settings" ADD CONSTRAINT "workspace_settings_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workspace_task_priority" ADD CONSTRAINT "workspace_task_priority_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workspace_task_status" ADD CONSTRAINT "workspace_task_status_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "workspace_time_block_type" ADD CONSTRAINT "workspace_time_block_type_workspace_id_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspace"("id") ON DELETE CASCADE;