
-- Create whitelabel_configs table
CREATE TABLE IF NOT EXISTS "whitelabel_configs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar DEFAULT 'LeadPro' NOT NULL,
	"logo_url" text,
	"primary_color" varchar DEFAULT '#3B82F6',
	"secondary_color" varchar DEFAULT '#1E40AF',
	"accent_color" varchar DEFAULT '#10B981',
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS "admin_users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"role" varchar DEFAULT 'admin' NOT NULL,
	"permissions" jsonb DEFAULT '{}',
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);

-- Create subscription_plans table
CREATE TABLE IF NOT EXISTS "subscription_plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"price" numeric(10,2) NOT NULL,
	"billing_interval" varchar DEFAULT 'monthly' NOT NULL,
	"max_leads" integer DEFAULT -1,
	"max_searches" integer DEFAULT -1,
	"max_enrichments" integer DEFAULT -1,
	"max_automations" integer DEFAULT -1,
	"max_webhooks" integer DEFAULT -1,
	"has_google_maps_integration" boolean DEFAULT true,
	"has_whatsapp_integration" boolean DEFAULT false,
	"has_ai_features" boolean DEFAULT false,
	"has_api_access" boolean DEFAULT false,
	"has_custom_branding" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"position" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

-- Create user_subscriptions table
CREATE TABLE IF NOT EXISTS "user_subscriptions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"plan_id" varchar NOT NULL,
	"asaas_customer_id" varchar,
	"asaas_subscription_id" varchar,
	"status" varchar DEFAULT 'active' NOT NULL,
	"current_period_start" timestamp,
	"current_period_end" timestamp,
	"cancel_at_period_end" boolean DEFAULT false,
	"trial_start" timestamp,
	"trial_end" timestamp,
	"leads_used" integer DEFAULT 0,
	"searches_used" integer DEFAULT 0,
	"enrichments_used" integer DEFAULT 0,
	"automations_used" integer DEFAULT 0,
	"webhooks_used" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);

-- Create payment_history table
CREATE TABLE IF NOT EXISTS "payment_history" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"subscription_id" varchar,
	"asaas_payment_id" varchar,
	"amount" numeric(10,2) NOT NULL,
	"status" varchar NOT NULL,
	"due_date" timestamp,
	"paid_date" timestamp,
	"created_at" timestamp DEFAULT now()
);

-- Add foreign key constraints
DO $$ BEGIN
 ALTER TABLE "admin_users" ADD CONSTRAINT "admin_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "user_subscriptions" ADD CONSTRAINT "user_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "user_subscriptions" ADD CONSTRAINT "user_subscriptions_plan_id_subscription_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "subscription_plans"("id");
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "payment_history" ADD CONSTRAINT "payment_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
 ALTER TABLE "payment_history" ADD CONSTRAINT "payment_history_subscription_id_user_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "user_subscriptions"("id");
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

-- Insert default subscription plans
INSERT INTO "subscription_plans" ("name", "description", "price", "billing_interval", "max_leads", "max_searches", "max_enrichments", "position") VALUES
('Básico', 'Plano ideal para começar', 29.90, 'monthly', 500, 50, 100, 1),
('Profissional', 'Para empresas em crescimento', 79.90, 'monthly', 2000, 200, 500, 2),
('Empresarial', 'Solução completa para grandes empresas', 149.90, 'monthly', -1, -1, -1, 3);

-- Insert default admin user (use your user ID)
INSERT INTO "admin_users" ("user_id", "role", "permissions", "is_active") VALUES
('42902945', 'super_admin', '{"users": true, "plans": true, "whitelabel": true}', true);
