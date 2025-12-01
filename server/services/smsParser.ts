import type { CategoryType } from "@shared/schema";

interface ParsedTransaction {
  amount: number;
  merchant: string | null;
  accountLast4: string | null;
  transactionType: "debit" | "credit" | "unknown";
  date: Date | null;
  rawText: string;
  confidence: number;
}

const bankPatterns = [
  {
    name: "HDFC",
    patterns: [
      /(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{2})?)\s*(?:debited|credited|spent|received)/i,
      /(?:debited|credited|spent|received)\s*(?:Rs\.?|INR)?\s*([\d,]+(?:\.\d{2})?)/i,
      /A\/c\s*(?:\*+|X+)(\d{4})/i,
    ],
  },
  {
    name: "ICICI",
    patterns: [
      /INR\s*([\d,]+(?:\.\d{2})?)\s*(?:debited|credited)/i,
      /Acct\s*(?:\*+|X+)(\d{4})/i,
    ],
  },
  {
    name: "SBI",
    patterns: [
      /(?:Rs\.?)\s*([\d,]+(?:\.\d{2})?)\s*(?:debited|credited)/i,
      /A\/c\s*no\.?\s*(?:\*+|X+)(\d{4})/i,
    ],
  },
  {
    name: "Axis",
    patterns: [
      /INR\s*([\d,]+(?:\.\d{2})?)\s*(?:spent|debited|credited)/i,
      /(?:Card|A\/c)\s*(?:ending|XX)(\d{4})/i,
    ],
  },
  {
    name: "Kotak",
    patterns: [
      /(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{2})?)/i,
      /A\/c\s*(?:\*+|X+)(\d{4})/i,
    ],
  },
];

const paymentAppPatterns = [
  {
    name: "Google Pay",
    identifiers: ["gpay", "google pay", "tez"],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  {
    name: "PhonePe",
    identifiers: ["phonepe", "phone pe"],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  {
    name: "Paytm",
    identifiers: ["paytm"],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  {
    name: "CRED",
    identifiers: ["cred"],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
];

const merchantKeywords: Record<string, { normalized: string; category: CategoryType }> = {
  swiggy: { normalized: "Swiggy", category: "food" },
  zomato: { normalized: "Zomato", category: "food" },
  uber: { normalized: "Uber", category: "transport" },
  ola: { normalized: "Ola", category: "transport" },
  rapido: { normalized: "Rapido", category: "transport" },
  amazon: { normalized: "Amazon", category: "shopping" },
  flipkart: { normalized: "Flipkart", category: "shopping" },
  myntra: { normalized: "Myntra", category: "shopping" },
  ajio: { normalized: "AJIO", category: "shopping" },
  bigbasket: { normalized: "BigBasket", category: "food" },
  blinkit: { normalized: "Blinkit", category: "food" },
  zepto: { normalized: "Zepto", category: "food" },
  dunzo: { normalized: "Dunzo", category: "food" },
  netflix: { normalized: "Netflix", category: "subscriptions" },
  spotify: { normalized: "Spotify", category: "subscriptions" },
  hotstar: { normalized: "Disney+ Hotstar", category: "subscriptions" },
  prime: { normalized: "Amazon Prime", category: "subscriptions" },
  jio: { normalized: "Jio", category: "bills" },
  airtel: { normalized: "Airtel", category: "bills" },
  vodafone: { normalized: "Vodafone", category: "bills" },
  vi: { normalized: "Vi", category: "bills" },
  bsnl: { normalized: "BSNL", category: "bills" },
  "electricity bill": { normalized: "Electricity Bill", category: "utilities" },
  "water bill": { normalized: "Water Bill", category: "utilities" },
  "gas bill": { normalized: "Gas Bill", category: "utilities" },
  lpg: { normalized: "LPG", category: "utilities" },
  irctc: { normalized: "IRCTC", category: "travel" },
  makemytrip: { normalized: "MakeMyTrip", category: "travel" },
  goibibo: { normalized: "Goibibo", category: "travel" },
  oyo: { normalized: "OYO", category: "travel" },
  bookmyshow: { normalized: "BookMyShow", category: "entertainment" },
  pvr: { normalized: "PVR", category: "entertainment" },
  inox: { normalized: "INOX", category: "entertainment" },
  apollo: { normalized: "Apollo", category: "health" },
  medplus: { normalized: "MedPlus", category: "health" },
  "1mg": { normalized: "1mg", category: "health" },
  pharmeasy: { normalized: "PharmEasy", category: "health" },
  netmeds: { normalized: "Netmeds", category: "health" },
};

function extractAmount(text: string): number | null {
  const patterns = [
    /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/i,
    /([\d,]+(?:\.\d{2})?)\s*(?:Rs\.?|INR|₹)/i,
    /(?:debited|credited|spent|received|paid)\s*(?:by|of|for|with)?\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
    /(?:amount|total)\s*(?:of|:)?\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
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

  return null;
}

function extractAccountLast4(text: string): string | null {
  const patterns = [
    /(?:A\/c|Acct|Account|Card)\s*(?:no\.?)?\s*(?:\*+|X+|xx|XX)(\d{4})/i,
    /(?:ending|linked)\s*(?:with|to)?\s*(\d{4})/i,
    /\*{4,}(\d{4})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

function extractMerchant(text: string): { name: string; category: CategoryType } | null {
  const lowerText = text.toLowerCase();
  
  for (const [keyword, info] of Object.entries(merchantKeywords)) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return { name: info.normalized, category: info.category };
    }
  }

  const infoPatterns = [
    /(?:Info|at|to|from|for|@)\s*:?\s*([A-Za-z][A-Za-z0-9\s]{2,30})/i,
    /(?:VPA|UPI)\s*:?\s*([a-z0-9]+)@/i,
  ];

  for (const pattern of infoPatterns) {
    const match = text.match(pattern);
    if (match) {
      const merchant = match[1].trim();
      if (merchant.length > 2 && merchant.length < 30) {
        return { name: merchant, category: "other" };
      }
    }
  }

  return null;
}

function extractTransactionType(text: string): "debit" | "credit" | "unknown" {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes("debited") || lowerText.includes("spent") || lowerText.includes("paid") || lowerText.includes("withdrawn")) {
    return "debit";
  }
  if (lowerText.includes("credited") || lowerText.includes("received") || lowerText.includes("refund")) {
    return "credit";
  }
  
  return "unknown";
}

function extractDate(text: string): Date | null {
  const patterns = [
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})/,
    /(\d{1,2})\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s*(?:')?(\d{2,4})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        let day: number, month: number, year: number;
        
        if (match[2].match(/[A-Za-z]/)) {
          day = parseInt(match[1]);
          const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
          month = monthNames.indexOf(match[2].toLowerCase());
          year = parseInt(match[3]);
        } else {
          day = parseInt(match[1]);
          month = parseInt(match[2]) - 1;
          year = parseInt(match[3]);
        }
        
        if (year < 100) {
          year += 2000;
        }
        
        const date = new Date(year, month, day);
        if (!isNaN(date.getTime())) {
          return date;
        }
      } catch {
        continue;
      }
    }
  }

  return null;
}

export function parseSMS(content: string): ParsedTransaction | null {
  const amount = extractAmount(content);
  
  if (!amount) {
    return null;
  }

  const merchant = extractMerchant(content);
  const accountLast4 = extractAccountLast4(content);
  const transactionType = extractTransactionType(content);
  const date = extractDate(content);

  let confidence = 0.5;
  if (merchant) confidence += 0.2;
  if (accountLast4) confidence += 0.1;
  if (date) confidence += 0.1;
  if (transactionType !== "unknown") confidence += 0.1;

  return {
    amount,
    merchant: merchant?.name || null,
    accountLast4,
    transactionType,
    date,
    rawText: content,
    confidence,
  };
}

export function parseMultipleSMS(messages: Array<{ content: string; sender?: string; timestamp?: string }>): ParsedTransaction[] {
  const results: ParsedTransaction[] = [];
  
  for (const message of messages) {
    const parsed = parseSMS(message.content);
    if (parsed) {
      if (message.timestamp && !parsed.date) {
        try {
          parsed.date = new Date(message.timestamp);
        } catch {
        }
      }
      results.push(parsed);
    }
  }
  
  return results;
}

export function getMerchantCategory(merchantName: string): CategoryType {
  const lowerName = merchantName.toLowerCase();
  
  for (const [keyword, info] of Object.entries(merchantKeywords)) {
    if (lowerName.includes(keyword.toLowerCase())) {
      return info.category;
    }
  }
  
  return "other";
}
