import {
  Utensils,
  Car,
  Film,
  ShoppingBag,
  FileText,
  Home,
  Heart,
  Plane,
  Smartphone,
  Sparkles,
  Zap,
  HelpCircle,
} from "lucide-react";

export type CategoryType =
  | "food"
  | "transport"
  | "entertainment"
  | "shopping"
  | "bills"
  | "housing"
  | "health"
  | "travel"
  | "subscriptions"
  | "personal"
  | "utilities"
  | "other";

interface CategoryIconProps {
  category: CategoryType;
  className?: string;
}

const categoryConfig: Record<CategoryType, { icon: typeof Utensils; color: string; bg: string }> = {
  food: { icon: Utensils, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/30" },
  transport: { icon: Car, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30" },
  entertainment: { icon: Film, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-900/30" },
  shopping: { icon: ShoppingBag, color: "text-pink-600 dark:text-pink-400", bg: "bg-pink-100 dark:bg-pink-900/30" },
  bills: { icon: FileText, color: "text-red-600 dark:text-red-400", bg: "bg-red-100 dark:bg-red-900/30" },
  housing: { icon: Home, color: "text-teal-600 dark:text-teal-400", bg: "bg-teal-100 dark:bg-teal-900/30" },
  health: { icon: Heart, color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-100 dark:bg-rose-900/30" },
  travel: { icon: Plane, color: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-100 dark:bg-cyan-900/30" },
  subscriptions: { icon: Smartphone, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-100 dark:bg-indigo-900/30" },
  personal: { icon: Sparkles, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-900/30" },
  utilities: { icon: Zap, color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-100 dark:bg-yellow-900/30" },
  other: { icon: HelpCircle, color: "text-gray-600 dark:text-gray-400", bg: "bg-gray-100 dark:bg-gray-800/30" },
};

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const config = categoryConfig[category] || categoryConfig.other;
  const Icon = config.icon;

  return (
    <div className={`p-2 rounded-lg ${config.bg} ${className}`}>
      <Icon className={`h-5 w-5 ${config.color}`} />
    </div>
  );
}

export function getCategoryLabel(category: CategoryType): string {
  const labels: Record<CategoryType, string> = {
    food: "Food & Dining",
    transport: "Transport",
    entertainment: "Entertainment",
    shopping: "Shopping",
    bills: "Bills & Payments",
    housing: "Housing",
    health: "Health",
    travel: "Travel",
    subscriptions: "Subscriptions",
    personal: "Personal Care",
    utilities: "Utilities",
    other: "Other",
  };
  return labels[category] || "Other";
}

export const categoryColors: Record<CategoryType, string> = {
  food: "hsl(30, 80%, 45%)",
  transport: "hsl(217, 91%, 40%)",
  entertainment: "hsl(280, 65%, 42%)",
  shopping: "hsl(340, 82%, 48%)",
  bills: "hsl(0, 84%, 40%)",
  housing: "hsl(168, 76%, 36%)",
  health: "hsl(350, 80%, 50%)",
  travel: "hsl(190, 85%, 40%)",
  subscriptions: "hsl(240, 60%, 50%)",
  personal: "hsl(45, 93%, 47%)",
  utilities: "hsl(50, 95%, 45%)",
  other: "hsl(0, 0%, 50%)",
};
