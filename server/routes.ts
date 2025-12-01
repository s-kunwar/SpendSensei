import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { categorizeExpense } from "./services/aiService";
import { parseSMS, parseMultipleSMS, getMerchantCategory } from "./services/smsParser";
import { parseNotification, parseMultipleNotifications } from "./services/notificationParser";
import { 
  categorizationRequestSchema, 
  smsIngestionSchema, 
  notificationIngestionSchema,
  insertExpenseSchema,
  type CategoryType,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/expenses", async (req, res) => {
    try {
      const expenses = await storage.getExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/:id", async (req, res) => {
    try {
      const expense = await storage.getExpense(req.params.id);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expense" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      res.status(400).json({ error: "Invalid expense data" });
    }
  });

  app.patch("/api/expenses/:id", async (req, res) => {
    try {
      const expense = await storage.updateExpense(req.params.id, req.body);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ error: "Failed to update expense" });
    }
  });

  app.delete("/api/expenses/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteExpense(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete expense" });
    }
  });

  app.post("/api/ai/categorize", async (req, res) => {
    try {
      const { text } = categorizationRequestSchema.parse(req.body);
      const result = await categorizeExpense(text);
      res.json(result);
    } catch (error) {
      console.error("Categorization error:", error);
      res.status(400).json({ error: "Failed to categorize expense" });
    }
  });

  app.post("/api/ai/quick-expense", async (req, res) => {
    try {
      const { text } = categorizationRequestSchema.parse(req.body);
      const categorization = await categorizeExpense(text);
      
      if (!categorization.amount) {
        return res.status(400).json({ error: "Could not extract amount from text" });
      }

      const expense = await storage.createExpense({
        amount: categorization.amount,
        description: categorization.description,
        category: categorization.category,
        source: "quick",
        merchant: categorization.merchant,
        rawText: text,
        confidence: categorization.confidence,
      });

      res.status(201).json({ expense, categorization });
    } catch (error) {
      console.error("Quick expense error:", error);
      res.status(400).json({ error: "Failed to create quick expense" });
    }
  });

  app.post("/api/ingest/sms", async (req, res) => {
    try {
      const { messages } = smsIngestionSchema.parse(req.body);
      const parsedTransactions = parseMultipleSMS(messages);
      
      const results = [];
      for (const transaction of parsedTransactions) {
        if (transaction.transactionType === "credit") {
          continue;
        }

        const ingestionEvent = await storage.createIngestionEvent({
          source: "sms",
          rawContent: transaction.rawText,
          status: "processing",
        });

        try {
          const category: CategoryType = transaction.merchant 
            ? getMerchantCategory(transaction.merchant) 
            : "other";

          const expense = await storage.createExpense({
            amount: transaction.amount,
            description: transaction.merchant || "SMS Transaction",
            category,
            source: "sms",
            merchant: transaction.merchant,
            rawText: transaction.rawText,
            date: transaction.date || new Date(),
            confidence: transaction.confidence,
          });

          await storage.updateIngestionEvent(ingestionEvent.id, {
            status: "completed",
            processedAt: new Date(),
            expenseId: expense.id,
            parsedData: JSON.stringify(transaction),
          });

          results.push({ 
            success: true, 
            expense, 
            ingestionEventId: ingestionEvent.id 
          });
        } catch (err) {
          await storage.updateIngestionEvent(ingestionEvent.id, {
            status: "failed",
            processedAt: new Date(),
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          });

          results.push({ 
            success: false, 
            error: "Failed to process transaction",
            ingestionEventId: ingestionEvent.id 
          });
        }
      }

      res.json({ 
        processed: parsedTransactions.length,
        created: results.filter(r => r.success).length,
        results 
      });
    } catch (error) {
      console.error("SMS ingestion error:", error);
      res.status(400).json({ error: "Failed to process SMS messages" });
    }
  });

  app.post("/api/ingest/sms/single", async (req, res) => {
    try {
      const { content, sender, timestamp } = req.body;
      
      if (!content || typeof content !== "string") {
        return res.status(400).json({ error: "Content is required" });
      }

      const parsed = parseSMS(content);
      
      if (!parsed) {
        return res.status(400).json({ 
          error: "Could not parse transaction from SMS",
          hint: "Make sure the SMS contains a transaction amount"
        });
      }

      if (parsed.transactionType === "credit") {
        return res.json({ 
          parsed, 
          skipped: true, 
          reason: "Credit transactions are not tracked as expenses" 
        });
      }

      const category: CategoryType = parsed.merchant 
        ? getMerchantCategory(parsed.merchant) 
        : "other";

      const expense = await storage.createExpense({
        amount: parsed.amount,
        description: parsed.merchant || "SMS Transaction",
        category,
        source: "sms",
        merchant: parsed.merchant,
        rawText: content,
        date: parsed.date || (timestamp ? new Date(timestamp) : new Date()),
        confidence: parsed.confidence,
      });

      res.status(201).json({ parsed, expense });
    } catch (error) {
      console.error("Single SMS ingestion error:", error);
      res.status(400).json({ error: "Failed to process SMS" });
    }
  });

  app.post("/api/ingest/notifications", async (req, res) => {
    try {
      const { notifications } = notificationIngestionSchema.parse(req.body);
      const parsedNotifications = parseMultipleNotifications(notifications);
      
      const results = [];
      for (const notification of parsedNotifications) {
        if (notification.transactionType === "credit") {
          continue;
        }

        const ingestionEvent = await storage.createIngestionEvent({
          source: "notification",
          rawContent: notification.rawText,
          status: "processing",
        });

        try {
          const expense = await storage.createExpense({
            amount: notification.amount,
            description: notification.merchant || `${notification.appName} Payment`,
            category: notification.category,
            source: "notification",
            merchant: notification.merchant,
            rawText: notification.rawText,
            date: notification.date,
            confidence: notification.confidence,
          });

          await storage.updateIngestionEvent(ingestionEvent.id, {
            status: "completed",
            processedAt: new Date(),
            expenseId: expense.id,
            parsedData: JSON.stringify(notification),
          });

          results.push({ 
            success: true, 
            expense, 
            ingestionEventId: ingestionEvent.id 
          });
        } catch (err) {
          await storage.updateIngestionEvent(ingestionEvent.id, {
            status: "failed",
            processedAt: new Date(),
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          });

          results.push({ 
            success: false, 
            error: "Failed to process notification",
            ingestionEventId: ingestionEvent.id 
          });
        }
      }

      res.json({ 
        processed: parsedNotifications.length,
        created: results.filter(r => r.success).length,
        results 
      });
    } catch (error) {
      console.error("Notification ingestion error:", error);
      res.status(400).json({ error: "Failed to process notifications" });
    }
  });

  app.post("/api/ingest/notifications/single", async (req, res) => {
    try {
      const { appName, title, content, timestamp } = req.body;
      
      if (!appName || !content) {
        return res.status(400).json({ error: "appName and content are required" });
      }

      const parsed = parseNotification({ appName, title, content, timestamp });
      
      if (!parsed) {
        return res.status(400).json({ 
          error: "Could not parse transaction from notification",
          hint: "Make sure the notification contains a payment amount"
        });
      }

      if (parsed.transactionType === "credit") {
        return res.json({ 
          parsed, 
          skipped: true, 
          reason: "Credit transactions are not tracked as expenses" 
        });
      }

      const expense = await storage.createExpense({
        amount: parsed.amount,
        description: parsed.merchant || `${parsed.appName} Payment`,
        category: parsed.category,
        source: "notification",
        merchant: parsed.merchant,
        rawText: parsed.rawText,
        date: parsed.date,
        confidence: parsed.confidence,
      });

      res.status(201).json({ parsed, expense });
    } catch (error) {
      console.error("Single notification ingestion error:", error);
      res.status(400).json({ error: "Failed to process notification" });
    }
  });

  app.get("/api/ingestions", async (req, res) => {
    try {
      const events = await storage.getIngestionEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ingestion events" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const expenses = await storage.getExpenses();
      const now = new Date();
      const thisMonth = expenses.filter(e => {
        const expenseDate = new Date(e.date);
        return expenseDate.getMonth() === now.getMonth() && 
               expenseDate.getFullYear() === now.getFullYear();
      });
      
      const lastMonth = expenses.filter(e => {
        const expenseDate = new Date(e.date);
        const lastMonthDate = new Date(now);
        lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
        return expenseDate.getMonth() === lastMonthDate.getMonth() && 
               expenseDate.getFullYear() === lastMonthDate.getFullYear();
      });

      const thisMonthTotal = thisMonth.reduce((sum, e) => sum + e.amount, 0);
      const lastMonthTotal = lastMonth.reduce((sum, e) => sum + e.amount, 0);
      const trend = lastMonthTotal > 0 
        ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 
        : 0;

      const categoryBreakdown: Record<string, number> = {};
      for (const expense of thisMonth) {
        categoryBreakdown[expense.category] = (categoryBreakdown[expense.category] || 0) + expense.amount;
      }

      const sourceBreakdown: Record<string, number> = {};
      for (const expense of expenses) {
        sourceBreakdown[expense.source] = (sourceBreakdown[expense.source] || 0) + 1;
      }

      res.json({
        thisMonth: thisMonthTotal,
        lastMonth: lastMonthTotal,
        trend: Math.round(trend),
        dailyAverage: Math.round(thisMonthTotal / now.getDate()),
        categoryBreakdown,
        sourceBreakdown,
        totalExpenses: expenses.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  return httpServer;
}
