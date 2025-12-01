import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const categoryTypes = [
  "food",
  "transport",
  "entertainment",
  "shopping",
  "bills",
  "housing",
  "health",
  "travel",
  "subscriptions",
  "personal",
  "utilities",
  "other",
] as const;

export type CategoryType = (typeof categoryTypes)[number];

export const sourceTypes = ["gmail", "manual", "quick", "sms", "notification"] as const;
export type SourceType = (typeof sourceTypes)[number];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  amount: real("amount").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull().$type<CategoryType>(),
  date: timestamp("date").notNull().defaultNow(),
  source: text("source").notNull().$type<SourceType>(),
  merchant: text("merchant"),
  rawText: text("raw_text"),
  userId: varchar("user_id"),
  confidence: real("confidence"),
});

export const ingestionEvents = pgTable("ingestion_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull().$type<SourceType>(),
  rawContent: text("raw_content").notNull(),
  parsedData: text("parsed_data"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  processedAt: timestamp("processed_at"),
  expenseId: varchar("expense_id"),
  errorMessage: text("error_message"),
});

export const merchants = pgTable("merchants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  normalizedName: text("normalized_name").notNull(),
  category: text("category").$type<CategoryType>(),
  aliases: text("aliases").array(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
});

export const insertIngestionEventSchema = createInsertSchema(ingestionEvents).omit({
  id: true,
  createdAt: true,
});

export const insertMerchantSchema = createInsertSchema(merchants).omit({
  id: true,
});

export const categorizationRequestSchema = z.object({
  text: z.string().min(1),
});

export const smsIngestionSchema = z.object({
  messages: z.array(z.object({
    content: z.string(),
    sender: z.string().optional(),
    timestamp: z.string().optional(),
  })),
});

export const notificationIngestionSchema = z.object({
  notifications: z.array(z.object({
    appName: z.string(),
    title: z.string().optional(),
    content: z.string(),
    timestamp: z.string().optional(),
  })),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type IngestionEvent = typeof ingestionEvents.$inferSelect;
export type InsertIngestionEvent = z.infer<typeof insertIngestionEventSchema>;
export type Merchant = typeof merchants.$inferSelect;
export type InsertMerchant = z.infer<typeof insertMerchantSchema>;
