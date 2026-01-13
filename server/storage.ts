import { 
  type User, type InsertUser,
  type Expense, type InsertExpense,
  type IngestionEvent, type InsertIngestionEvent,
  type Merchant, type InsertMerchant,
  type CategoryType, type SourceType,
  users, expenses, ingestionEvents, merchants,
} from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private expenses: Map<string, Expense>;
  private ingestionEvents: Map<string, IngestionEvent>;
  private merchants: Map<string, Merchant>;

  constructor() {
    this.users = new Map();
    this.expenses = new Map();
    this.ingestionEvents = new Map();
    this.merchants = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getExpenses(): Promise<Expense[]> {
    return Array.from(this.expenses.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getExpense(id: string): Promise<Expense | undefined> {
    return this.expenses.get(id);
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = { 
      id,
      amount: insertExpense.amount,
      description: insertExpense.description,
      category: insertExpense.category as CategoryType,
      source: insertExpense.source as SourceType,
      date: insertExpense.date || new Date(),
      merchant: insertExpense.merchant || null,
      rawText: insertExpense.rawText || null,
      userId: insertExpense.userId || null,
      confidence: insertExpense.confidence || null,
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async updateExpense(id: string, updates: Partial<InsertExpense>): Promise<Expense | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;
    
    const updated: Expense = { 
      ...expense, 
      ...updates,
      category: (updates.category || expense.category) as CategoryType,
      source: (updates.source || expense.source) as SourceType,
    };
    this.expenses.set(id, updated);
    return updated;
  }

  async deleteExpense(id: string): Promise<boolean> {
    return this.expenses.delete(id);
  }

  async getIngestionEvents(): Promise<IngestionEvent[]> {
    return Array.from(this.ingestionEvents.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getIngestionEvent(id: string): Promise<IngestionEvent | undefined> {
    return this.ingestionEvents.get(id);
  }

  async createIngestionEvent(insertEvent: InsertIngestionEvent): Promise<IngestionEvent> {
    const id = randomUUID();
    const event: IngestionEvent = {
      id,
      source: insertEvent.source as SourceType,
      rawContent: insertEvent.rawContent,
      status: insertEvent.status || "pending",
      createdAt: new Date(),
      parsedData: insertEvent.parsedData || null,
      processedAt: insertEvent.processedAt || null,
      expenseId: insertEvent.expenseId || null,
      errorMessage: insertEvent.errorMessage || null,
    };
    this.ingestionEvents.set(id, event);
    return event;
  }

  async updateIngestionEvent(id: string, updates: Partial<InsertIngestionEvent>): Promise<IngestionEvent | undefined> {
    const event = this.ingestionEvents.get(id);
    if (!event) return undefined;
    
    const updated: IngestionEvent = { 
      ...event, 
      ...updates,
      source: (updates.source || event.source) as SourceType,
    };
    this.ingestionEvents.set(id, updated);
    return updated;
  }

  async getMerchants(): Promise<Merchant[]> {
    return Array.from(this.merchants.values());
  }

  async getMerchant(id: string): Promise<Merchant | undefined> {
    return this.merchants.get(id);
  }

  async getMerchantByName(name: string): Promise<Merchant | undefined> {
    const normalizedName = name.toLowerCase().trim();
    return Array.from(this.merchants.values()).find(
      (m) => m.normalizedName.toLowerCase() === normalizedName || m.name.toLowerCase() === normalizedName
    );
  }

  async createMerchant(insertMerchant: InsertMerchant): Promise<Merchant> {
    const id = randomUUID();
    const merchant: Merchant = {
      id,
      name: insertMerchant.name,
      normalizedName: insertMerchant.normalizedName,
      category: (insertMerchant.category || null) as CategoryType | null,
      aliases: insertMerchant.aliases || null,
    };
    this.merchants.set(id, merchant);
    return merchant;
  }

  async seedData(): Promise<void> {
    try {
      if (this.expenses.size > 20) return;

      console.log("Fetching real dummy data from JSONPlaceholder...");
      const postsResponse = await fetch("https://jsonplaceholder.typicode.com/posts");
      const posts = await postsResponse.json() as { title: string; body: string }[];
      
      const now = new Date();
      const categories: CategoryType[] = ["food", "transport", "entertainment", "shopping", "bills", "housing", "health", "travel", "subscriptions", "personal", "utilities", "other"];
      const merchantsArr = [
        "Swiggy", "Zomato", "Uber", "Amazon", "Flipkart", "Netflix", "Airtel", "Starbucks", "PVR", "Apollo Pharmacy",
        "BigBasket", "Blinkit", "Dunzo", "Ola", "Rapido", "Reliance Digital", "Myntra", "Ajio", "Zudio", "Decathlon"
      ];
      const sources: SourceType[] = ["gmail", "sms", "notification", "quick", "manual"];

      for (let i = 0; i < Math.min(posts.length, 365); i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        
        const post = posts[i];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const amount = Math.floor(Math.random() * 2000) + 100;
        const merchant = merchantsArr[Math.floor(Math.random() * merchantsArr.length)];
        const source = sources[Math.floor(Math.random() * sources.length)];
        
        await this.createExpense({
          amount,
          description: post.title.slice(0, 50),
          category,
          date,
          source,
          merchant,
          confidence: 0.9,
          rawText: post.body,
          userId: null
        });
      }
      console.log(`Seeded ${Math.min(posts.length, 365)} records.`);
    } catch (error) {
      console.error("Error seeding data:", error);
    }
  }
}

export const storage = new MemStorage();
