import { MonthlyTrendChart } from "../MonthlyTrendChart";
import type { Expense } from "../ExpenseItem";
import { subMonths, subDays } from "date-fns";

const mockExpenses: Expense[] = [
  { id: "1", amount: 3500, description: "Food", category: "food", date: new Date(), source: "gmail" },
  { id: "2", amount: 2200, description: "Transport", category: "transport", date: subDays(new Date(), 5), source: "gmail" },
  { id: "3", amount: 4500, description: "Shopping", category: "shopping", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "4", amount: 3800, description: "Bills", category: "bills", date: subMonths(new Date(), 1), source: "manual" },
  { id: "5", amount: 6200, description: "Travel", category: "travel", date: subMonths(new Date(), 2), source: "gmail" },
  { id: "6", amount: 4100, description: "Health", category: "health", date: subMonths(new Date(), 3), source: "manual" },
  { id: "7", amount: 5500, description: "Shopping", category: "shopping", date: subMonths(new Date(), 4), source: "gmail" },
  { id: "8", amount: 4800, description: "Food", category: "food", date: subMonths(new Date(), 5), source: "gmail" },
];

export default function MonthlyTrendChartExample() {
  return <MonthlyTrendChart expenses={mockExpenses} />;
}
