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
  seedData(): Promise<void>;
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
      category: insertExpense.category as any,
      source: insertExpense.source as any,
      date: insertExpense.date || new Date(),
    }).returning();
    return expense;
  }

  async updateExpense(id: string, updates: Partial<InsertExpense>): Promise<Expense | undefined> {
    const [expense] = await db.update(expenses)
      .set({
        ...updates,
        category: updates.category as any,
        source: updates.source as any,
      })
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
      source: insertEvent.source as any,
      status: insertEvent.status || "pending",
    }).returning();
    return event;
  }

  async updateIngestionEvent(id: string, updates: Partial<InsertIngestionEvent>): Promise<IngestionEvent | undefined> {
    const [event] = await db.update(ingestionEvents)
      .set({
        ...updates,
        source: updates.source as any,
      })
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
    const [merchant] = await db.insert(merchants).values({
      ...insertMerchant,
      category: insertMerchant.category as any,
    }).returning();
    return merchant;
  }

  async seedData(): Promise<void> {
    try {
      const existing = await this.getExpenses();
      if (existing.length > 100) return; // Already heavily seeded

      const now = new Date();
      const categories: CategoryType[] = ["food", "transport", "entertainment", "shopping", "bills", "housing", "health", "travel", "subscriptions", "personal", "utilities", "other"];
      const merchantsArr = [
        "Swiggy", "Zomato", "Uber", "Amazon", "Flipkart", "Netflix", "Airtel", "Starbucks", "PVR", "Apollo Pharmacy",
        "BigBasket", "Blinkit", "Dunzo", "Ola", "Rapido", "Reliance Digital", "Myntra", "Ajio", "Zudio", "Decathlon",
        "Spotify", "Disney+ Hotstar", "Youtube Premium", "Google One", "iCloud", "Gym Membership", "Urban Company"
      ];
      const sources: SourceType[] = ["gmail", "sms", "notification", "quick", "manual"];

      // Generate 365 days of data
      for (let i = 0; i < 365; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        
        // 1-5 transactions per day to make it look active
        const dailyCount = Math.floor(Math.random() * 5) + 1;
        const dailyData: any[] = [];
        
        for (let j = 0; j < dailyCount; j++) {
          const category = categories[Math.floor(Math.random() * categories.length)];
          // Realistic amount ranges based on category
          let minAmount = 50;
          let maxAmount = 500;
          
          if (category === "housing" || category === "bills") {
             minAmount = 500;
             maxAmount = 5000;
          } else if (category === "travel") {
             minAmount = 1000;
             maxAmount = 10000;
          } else if (category === "shopping") {
             minAmount = 200;
             maxAmount = 3000;
          }

          const amount = Math.floor(Math.random() * (maxAmount - minAmount)) + minAmount;
          const merchant = merchantsArr[Math.floor(Math.random() * merchantsArr.length)];
          const source = sources[Math.floor(Math.random() * sources.length)];
          
          dailyData.push({
            amount,
            description: `${merchant} - ${category}`,
            category: category as any,
            date,
            source: source as any,
            merchant,
            confidence: 0.9,
            rawText: null,
            userId: null
          });
        }
        if (dailyData.length > 0) {
          await db.insert(expenses).values(dailyData);
        }
      }
    } catch (error) {
      console.error("Error seeding data:", error);
    }
  }
}

export const storage = new DatabaseStorage();
