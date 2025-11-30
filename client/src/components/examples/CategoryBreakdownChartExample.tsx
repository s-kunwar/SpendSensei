import { CategoryBreakdownChart } from "../CategoryBreakdownChart";
import type { Expense } from "../ExpenseItem";
import { subDays } from "date-fns";

const mockExpenses: Expense[] = [
  { id: "1", amount: 3500, description: "Food expenses", category: "food", date: new Date(), source: "gmail" },
  { id: "2", amount: 2200, description: "Transport", category: "transport", date: subDays(new Date(), 1), source: "gmail" },
  { id: "3", amount: 1500, description: "Entertainment", category: "entertainment", date: subDays(new Date(), 2), source: "gmail" },
  { id: "4", amount: 4500, description: "Shopping", category: "shopping", date: subDays(new Date(), 3), source: "gmail" },
  { id: "5", amount: 1200, description: "Subscriptions", category: "subscriptions", date: subDays(new Date(), 5), source: "manual" },
];

export default function CategoryBreakdownChartExample() {
  return <CategoryBreakdownChart expenses={mockExpenses} />;
}
