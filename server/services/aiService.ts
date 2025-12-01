import type { CategoryType } from "@shared/schema";

interface CategorizationResult {
  amount: number | null;
  description: string;
  category: CategoryType;
  merchant: string | null;
  confidence: number;
}

interface GroqResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

const categoryKeywords: Record<CategoryType, string[]> = {
  food: ["pizza", "burger", "food", "lunch", "dinner", "breakfast", "coffee", "tea", "restaurant", "swiggy", "zomato", "dominos", "mcdonald", "kfc", "starbucks", "cafe", "biryani", "snacks", "meal", "eat", "dine"],
  transport: ["uber", "ola", "rapido", "petrol", "fuel", "diesel", "metro", "bus", "train", "cab", "taxi", "auto", "rickshaw", "parking", "toll", "flight", "airport"],
  entertainment: ["movie", "netflix", "spotify", "prime", "hotstar", "youtube", "game", "gaming", "concert", "show", "theatre", "cinema", "pvr", "inox"],
  shopping: ["amazon", "flipkart", "myntra", "ajio", "clothes", "dress", "shirt", "shoes", "shopping", "mall", "store", "online", "order"],
  bills: ["electricity", "water", "gas", "internet", "wifi", "broadband", "mobile", "recharge", "postpaid", "prepaid", "bill", "payment", "emi", "loan"],
  housing: ["rent", "maintenance", "society", "flat", "apartment", "home", "furniture", "repair", "plumber", "electrician"],
  health: ["doctor", "hospital", "medicine", "pharmacy", "medical", "clinic", "apollo", "medplus", "1mg", "pharmeasy", "gym", "fitness"],
  travel: ["hotel", "booking", "makemytrip", "goibibo", "oyo", "airbnb", "trip", "vacation", "holiday", "travel"],
  subscriptions: ["subscription", "membership", "premium", "annual", "monthly", "plan"],
  personal: ["salon", "spa", "haircut", "grooming", "beauty", "parlour", "cosmetics"],
  utilities: ["electricity", "water", "gas", "cylinder", "lpg", "utility"],
  other: [],
};

const merchantPatterns: Record<string, { normalized: string; category: CategoryType }> = {
  swiggy: { normalized: "Swiggy", category: "food" },
  zomato: { normalized: "Zomato", category: "food" },
  uber: { normalized: "Uber", category: "transport" },
  ola: { normalized: "Ola", category: "transport" },
  amazon: { normalized: "Amazon", category: "shopping" },
  flipkart: { normalized: "Flipkart", category: "shopping" },
  netflix: { normalized: "Netflix", category: "entertainment" },
  spotify: { normalized: "Spotify", category: "entertainment" },
  gpay: { normalized: "Google Pay", category: "other" },
  phonepe: { normalized: "PhonePe", category: "other" },
  paytm: { normalized: "Paytm", category: "other" },
  bigbasket: { normalized: "BigBasket", category: "food" },
  blinkit: { normalized: "Blinkit", category: "food" },
  zepto: { normalized: "Zepto", category: "food" },
  bookmyshow: { normalized: "BookMyShow", category: "entertainment" },
  makemytrip: { normalized: "MakeMyTrip", category: "travel" },
  myntra: { normalized: "Myntra", category: "shopping" },
};

function extractAmountFromText(text: string): number | null {
  const patterns = [
    /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{2})?)/i,
    /([\d,]+(?:\.\d{2})?)\s*(?:rs\.?|inr|₹)/i,
    /(?:debited|credited|spent|paid|received)\s*(?:by|of|for)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
    /^([\d,]+(?:\.\d{2})?)\s+(?:on|for|at)/i,
    /(?:amount|total|sum)\s*(?:of|:)?\s*(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const amountStr = match[1].replace(/,/g, "");
      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 0) {
        return amount;
      }
    }
  }

  const simpleMatch = text.match(/(\d+(?:\.\d{2})?)/);
  if (simpleMatch) {
    const amount = parseFloat(simpleMatch[1]);
    if (!isNaN(amount) && amount > 0 && amount < 10000000) {
      return amount;
    }
  }

  return null;
}

function detectMerchant(text: string): { name: string; category: CategoryType } | null {
  const lowerText = text.toLowerCase();
  
  for (const [pattern, info] of Object.entries(merchantPatterns)) {
    if (lowerText.includes(pattern)) {
      return { name: info.normalized, category: info.category };
    }
  }
  
  return null;
}

function detectCategoryFromKeywords(text: string): CategoryType {
  const lowerText = text.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return category as CategoryType;
      }
    }
  }
  
  return "other";
}

function extractDescriptionFromText(text: string): string {
  const cleaned = text
    .replace(/(?:rs\.?|inr|₹)\s*[\d,]+(?:\.\d{2})?/gi, "")
    .replace(/[\d,]+(?:\.\d{2})?\s*(?:rs\.?|inr|₹)/gi, "")
    .replace(/^\d+\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
  
  const words = cleaned.split(" ").filter(w => w.length > 0);
  if (words.length > 0) {
    return words.slice(0, 6).join(" ");
  }
  
  return text.slice(0, 50);
}

export async function categorizeWithAI(text: string): Promise<CategorizationResult> {
  const amount = extractAmountFromText(text);
  const merchantInfo = detectMerchant(text);
  let category: CategoryType = merchantInfo?.category || detectCategoryFromKeywords(text);
  const description = extractDescriptionFromText(text);
  
  const groqApiKey = process.env.GROQ_API_KEY;
  
  if (groqApiKey) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${groqApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content: `You are an expense categorizer. Given a text about an expense, extract:
1. amount (number only, no currency symbols)
2. category (one of: food, transport, entertainment, shopping, bills, housing, health, travel, subscriptions, personal, utilities, other)
3. merchant (if identifiable)
4. brief description (max 5 words)

Respond in JSON format only: {"amount": number, "category": "string", "merchant": "string or null", "description": "string"}`
            },
            {
              role: "user",
              content: text
            }
          ],
          temperature: 0.1,
          max_tokens: 150,
        }),
      });

      if (response.ok) {
        const data = await response.json() as GroqResponse;
        const content = data.choices[0]?.message?.content;
        if (content) {
          try {
            const parsed = JSON.parse(content);
            return {
              amount: parsed.amount || amount,
              description: parsed.description || description,
              category: parsed.category || category,
              merchant: parsed.merchant || merchantInfo?.name || null,
              confidence: 0.9,
            };
          } catch {
            console.log("Failed to parse AI response, using fallback");
          }
        }
      }
    } catch (error) {
      console.error("Groq API error:", error);
    }
  }

  return {
    amount,
    description: description || text.slice(0, 50),
    category,
    merchant: merchantInfo?.name || null,
    confidence: merchantInfo ? 0.8 : 0.6,
  };
}

export async function categorizeExpense(text: string): Promise<CategorizationResult> {
  return categorizeWithAI(text);
}
