import type { CategoryType } from "@shared/schema";

interface ParsedNotification {
  amount: number;
  merchant: string | null;
  appName: string;
  transactionType: "debit" | "credit" | "unknown";
  date: Date;
  rawText: string;
  category: CategoryType;
  confidence: number;
}

const paymentApps: Record<string, { patterns: RegExp[]; amountPattern: RegExp }> = {
  "Google Pay": {
    patterns: [/gpay/i, /google pay/i, /tez/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "PhonePe": {
    patterns: [/phonepe/i, /phone pe/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "Paytm": {
    patterns: [/paytm/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "CRED": {
    patterns: [/cred/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "Amazon Pay": {
    patterns: [/amazon pay/i, /amazonpay/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "WhatsApp Pay": {
    patterns: [/whatsapp pay/i, /wa pay/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
  "BHIM": {
    patterns: [/bhim/i, /upi/i],
    amountPattern: /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/i,
  },
};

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
  instamart: { normalized: "Instamart", category: "food" },
  netflix: { normalized: "Netflix", category: "subscriptions" },
  spotify: { normalized: "Spotify", category: "subscriptions" },
  hotstar: { normalized: "Disney+ Hotstar", category: "subscriptions" },
  prime: { normalized: "Amazon Prime", category: "subscriptions" },
  bookmyshow: { normalized: "BookMyShow", category: "entertainment" },
  pvr: { normalized: "PVR", category: "entertainment" },
  inox: { normalized: "INOX", category: "entertainment" },
  irctc: { normalized: "IRCTC", category: "travel" },
  makemytrip: { normalized: "MakeMyTrip", category: "travel" },
  goibibo: { normalized: "Goibibo", category: "travel" },
  oyo: { normalized: "OYO", category: "travel" },
  cleartrip: { normalized: "Cleartrip", category: "travel" },
  ixigo: { normalized: "Ixigo", category: "travel" },
  redbus: { normalized: "RedBus", category: "travel" },
};

function identifyPaymentApp(appName: string, content: string): string | null {
  const lowerAppName = appName.toLowerCase();
  const lowerContent = content.toLowerCase();
  
  for (const [app, config] of Object.entries(paymentApps)) {
    for (const pattern of config.patterns) {
      if (pattern.test(lowerAppName) || pattern.test(lowerContent)) {
        return app;
      }
    }
  }
  
  return null;
}

function extractAmount(text: string): number | null {
  const patterns = [
    /(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d{2})?)/i,
    /([\d,]+(?:\.\d{2})?)\s*(?:Rs\.?|INR|₹)/i,
    /(?:paid|received|sent|debited|credited)\s*(?:Rs\.?|INR|₹)?\s*([\d,]+(?:\.\d{2})?)/i,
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

function extractMerchant(text: string): { name: string; category: CategoryType } | null {
  const lowerText = text.toLowerCase();
  
  for (const [keyword, info] of Object.entries(merchantKeywords)) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return { name: info.normalized, category: info.category };
    }
  }

  const toPatterns = [
    /(?:paid to|sent to|to)\s+([A-Za-z][A-Za-z0-9\s\.]{2,30})/i,
    /(?:from|received from)\s+([A-Za-z][A-Za-z0-9\s\.]{2,30})/i,
    /(?:at|@)\s+([A-Za-z][A-Za-z0-9\s\.]{2,30})/i,
  ];

  for (const pattern of toPatterns) {
    const match = text.match(pattern);
    if (match) {
      const merchant = match[1].trim().replace(/[\.]+$/, "");
      if (merchant.length > 2 && merchant.length < 30 && !merchant.match(/^(rs|inr|upi|bank)/i)) {
        return { name: merchant, category: "other" };
      }
    }
  }

  return null;
}

function extractTransactionType(text: string): "debit" | "credit" | "unknown" {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes("paid") || lowerText.includes("sent") || lowerText.includes("debited") || lowerText.includes("spent")) {
    return "debit";
  }
  if (lowerText.includes("received") || lowerText.includes("credited") || lowerText.includes("refund")) {
    return "credit";
  }
  
  return "unknown";
}

export function parseNotification(notification: {
  appName: string;
  title?: string;
  content: string;
  timestamp?: string;
}): ParsedNotification | null {
  const fullText = `${notification.title || ""} ${notification.content}`;
  
  const amount = extractAmount(fullText);
  if (!amount) {
    return null;
  }

  const paymentApp = identifyPaymentApp(notification.appName, fullText);
  const merchant = extractMerchant(fullText);
  const transactionType = extractTransactionType(fullText);

  let date: Date;
  if (notification.timestamp) {
    try {
      date = new Date(notification.timestamp);
      if (isNaN(date.getTime())) {
        date = new Date();
      }
    } catch {
      date = new Date();
    }
  } else {
    date = new Date();
  }

  let confidence = 0.5;
  if (paymentApp) confidence += 0.2;
  if (merchant) confidence += 0.2;
  if (transactionType !== "unknown") confidence += 0.1;

  return {
    amount,
    merchant: merchant?.name || null,
    appName: paymentApp || notification.appName,
    transactionType,
    date,
    rawText: fullText,
    category: merchant?.category || "other",
    confidence,
  };
}

export function parseMultipleNotifications(
  notifications: Array<{
    appName: string;
    title?: string;
    content: string;
    timestamp?: string;
  }>
): ParsedNotification[] {
  const results: ParsedNotification[] = [];
  
  for (const notification of notifications) {
    const parsed = parseNotification(notification);
    if (parsed) {
      results.push(parsed);
    }
  }
  
  return results;
}

export function isPaymentNotification(appName: string, content: string): boolean {
  const lowerAppName = appName.toLowerCase();
  const lowerContent = content.toLowerCase();
  
  for (const config of Object.values(paymentApps)) {
    for (const pattern of config.patterns) {
      if (pattern.test(lowerAppName)) {
        return true;
      }
    }
  }
  
  const paymentKeywords = ["paid", "received", "sent", "debited", "credited", "₹", "rs.", "inr", "upi", "transaction"];
  return paymentKeywords.some(keyword => lowerContent.includes(keyword));
}
