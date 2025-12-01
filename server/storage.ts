import { 
  type User, type InsertUser,
  type Expense, type InsertExpense,
  type IngestionEvent, type InsertIngestionEvent,
  type Merchant, type InsertMerchant,
  type CategoryType, type SourceType,
  users, expenses, ingestionEvents, merchants,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getExpenses(): Promise<Expense[]>;
  getExpense(id: string): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;
  
  getIngestionEvents(): Promise<IngestionEvent[]>;
  getIngestionEvent(id: string): Promise<IngestionEvent | undefined>;
  createIngestionEvent(event: InsertIngestionEvent): Promise<IngestionEvent>;
  updateIngestionEvent(id: string, event: Partial<InsertIngestionEvent>): Promise<IngestionEvent | undefined>;
  
  getMerchants(): Promise<Merchant[]>;
  getMerchant(id: string): Promise<Merchant | undefined>;
  getMerchantByName(name: string): Promise<Merchant | undefined>;
  createMerchant(merchant: InsertMerchant): Promise<Merchant>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getExpenses(): Promise<Expense[]> {
    return db.select().from(expenses).orderBy(desc(expenses.date));
  }

  async getExpense(id: string): Promise<Expense | undefined> {
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
    return expense;
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const [expense] = await db.insert(expenses).values({
      ...insertExpense,
      date: insertExpense.date || new Date(),
    }).returning();
    return expense;
  }

  async updateExpense(id: string, updates: Partial<InsertExpense>): Promise<Expense | undefined> {
    const [expense] = await db.update(expenses)
      .set(updates)
      .where(eq(expenses.id, id))
      .returning();
    return expense;
  }

  async deleteExpense(id: string): Promise<boolean> {
    const result = await db.delete(expenses).where(eq(expenses.id, id)).returning();
    return result.length > 0;
  }

  async getIngestionEvents(): Promise<IngestionEvent[]> {
    return db.select().from(ingestionEvents).orderBy(desc(ingestionEvents.createdAt));
  }

  async getIngestionEvent(id: string): Promise<IngestionEvent | undefined> {
    const [event] = await db.select().from(ingestionEvents).where(eq(ingestionEvents.id, id));
    return event;
  }

  async createIngestionEvent(insertEvent: InsertIngestionEvent): Promise<IngestionEvent> {
    const [event] = await db.insert(ingestionEvents).values({
      ...insertEvent,
      status: insertEvent.status || "pending",
    }).returning();
    return event;
  }

  async updateIngestionEvent(id: string, updates: Partial<InsertIngestionEvent>): Promise<IngestionEvent | undefined> {
    const [event] = await db.update(ingestionEvents)
      .set(updates)
      .where(eq(ingestionEvents.id, id))
      .returning();
    return event;
  }

  async getMerchants(): Promise<Merchant[]> {
    return db.select().from(merchants);
  }

  async getMerchant(id: string): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, id));
    return merchant;
  }

  async getMerchantByName(name: string): Promise<Merchant | undefined> {
    const normalizedName = name.toLowerCase().trim();
    const allMerchants = await db.select().from(merchants);
    return allMerchants.find(
      (m) => m.normalizedName.toLowerCase() === normalizedName || m.name.toLowerCase() === normalizedName
    );
  }

  async createMerchant(insertMerchant: InsertMerchant): Promise<Merchant> {
    const [merchant] = await db.insert(merchants).values(insertMerchant).returning();
    return merchant;
  }
}

export const storage = new DatabaseStorage();
