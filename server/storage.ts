import { 
  type User, type InsertUser,
  type Expense, type InsertExpense,
  type IngestionEvent, type InsertIngestionEvent,
  type Merchant, type InsertMerchant,
  type CategoryType, type SourceType,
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
    
    this.seedData();
  }

  private seedData() {
    const now = new Date();
    const seedExpenses: Omit<Expense, "id">[] = [
      { amount: 450, description: "Swiggy - Burger King", category: "food", date: now, source: "gmail", merchant: "Swiggy", rawText: null, userId: null, confidence: 0.9 },
      { amount: 1200, description: "Uber Ride to Airport", category: "transport", date: new Date(now.getTime() - 86400000), source: "gmail", merchant: "Uber", rawText: null, userId: null, confidence: 0.9 },
      { amount: 299, description: "Netflix Monthly", category: "subscriptions", date: new Date(now.getTime() - 2 * 86400000), source: "gmail", merchant: "Netflix", rawText: null, userId: null, confidence: 0.95 },
      { amount: 2500, description: "Amazon - Electronics", category: "shopping", date: new Date(now.getTime() - 3 * 86400000), source: "gmail", merchant: "Amazon", rawText: null, userId: null, confidence: 0.9 },
      { amount: 850, description: "Electricity Bill", category: "utilities", date: new Date(now.getTime() - 5 * 86400000), source: "manual", merchant: null, rawText: null, userId: null, confidence: 1 },
      { amount: 180, description: "Coffee at Starbucks", category: "food", date: new Date(now.getTime() - 6 * 86400000), source: "quick", merchant: "Starbucks", rawText: "180 coffee starbucks", userId: null, confidence: 0.8 },
      { amount: 500, description: "Petrol", category: "transport", date: new Date(now.getTime() - 7 * 86400000), source: "manual", merchant: null, rawText: null, userId: null, confidence: 1 },
      { amount: 1500, description: "Doctor Visit", category: "health", date: new Date(now.getTime() - 10 * 86400000), source: "manual", merchant: "Apollo Clinic", rawText: null, userId: null, confidence: 1 },
      { amount: 3200, description: "Zara - Clothes", category: "shopping", date: new Date(now.getTime() - 12 * 86400000), source: "gmail", merchant: "Zara", rawText: null, userId: null, confidence: 0.85 },
      { amount: 650, description: "Movie Night", category: "entertainment", date: new Date(now.getTime() - 14 * 86400000), source: "quick", merchant: "PVR", rawText: "650 movie pvr", userId: null, confidence: 0.75 },
    ];

    for (const expense of seedExpenses) {
      const id = randomUUID();
      this.expenses.set(id, { ...expense, id });
    }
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
}

export const storage = new MemStorage();
