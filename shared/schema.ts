import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Search templates for saved search configurations
export const searchTemplates = pgTable("search_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  category: varchar("category"),
  location: varchar("location"),
  radius: integer("radius"),
  minRating: decimal("min_rating", { precision: 2, scale: 1 }),
  minReviews: integer("min_reviews"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Funnel stages
export const funnelStages = pgTable("funnel_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(),
  position: integer("position").notNull(),
  color: varchar("color").default('#3B82F6'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Leads table
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  funnelStageId: varchar("funnel_stage_id").references(() => funnelStages.id),
  
  // Basic Google Maps data
  name: varchar("name").notNull(),
  category: varchar("category"),
  address: text("address"),
  location: varchar("location"),
  rating: decimal("rating", { precision: 2, scale: 1 }),
  reviewCount: integer("review_count"),
  googleMapsUrl: text("google_maps_url"),
  placeId: varchar("place_id").unique(),
  
  // Enriched data
  phone: varchar("phone"),
  website: text("website"),
  email: varchar("email"),
  socialLinks: jsonb("social_links"), // {facebook, instagram, linkedin, etc}
  enrichmentStatus: varchar("enrichment_status").default('pending'), // pending, processing, completed, failed
  
  // Status and metadata
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// OAuth configurations for Google Maps
export const oauthConfigs = pgTable("oauth_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  provider: varchar("provider").notNull(), // 'google_maps'
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  searchTemplates: many(searchTemplates),
  funnelStages: many(funnelStages),
  leads: many(leads),
  oauthConfigs: many(oauthConfigs),
}));

export const searchTemplatesRelations = relations(searchTemplates, ({ one }) => ({
  user: one(users, {
    fields: [searchTemplates.userId],
    references: [users.id],
  }),
}));

export const funnelStagesRelations = relations(funnelStages, ({ one, many }) => ({
  user: one(users, {
    fields: [funnelStages.userId],
    references: [users.id],
  }),
  leads: many(leads),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  user: one(users, {
    fields: [leads.userId],
    references: [users.id],
  }),
  funnelStage: one(funnelStages, {
    fields: [leads.funnelStageId],
    references: [funnelStages.id],
  }),
}));

export const oauthConfigsRelations = relations(oauthConfigs, ({ one }) => ({
  user: one(users, {
    fields: [oauthConfigs.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertSearchTemplateSchema = createInsertSchema(searchTemplates).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFunnelStageSchema = createInsertSchema(funnelStages).omit({
  id: true,
  userId: true,
  position: true,
  createdAt: true,
});

export const insertLeadSchema = createInsertSchema(leads).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOauthConfigSchema = createInsertSchema(oauthConfigs).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type SearchTemplate = typeof searchTemplates.$inferSelect;
export type InsertSearchTemplate = z.infer<typeof insertSearchTemplateSchema>;
export type FunnelStage = typeof funnelStages.$inferSelect;
export type InsertFunnelStage = z.infer<typeof insertFunnelStageSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type OauthConfig = typeof oauthConfigs.$inferSelect;
export type InsertOauthConfig = z.infer<typeof insertOauthConfigSchema>;

// Extended types with relations
export type LeadWithStage = Lead & {
  funnelStage: FunnelStage | null;
};
