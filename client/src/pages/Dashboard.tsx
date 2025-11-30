import { StatCard } from "@/components/StatCard";
import { ExpenseList } from "@/components/ExpenseList";
import { CategoryBreakdownChart } from "@/components/CategoryBreakdownChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";
import { GmailSync } from "@/components/GmailSync";
import { QuickExpenseInput } from "@/components/QuickExpenseInput";
import type { Expense } from "@/components/ExpenseItem";
import { Wallet, TrendingUp, Calendar } from "lucide-react";
import { subDays, subMonths } from "date-fns";

// todo: remove mock functionality - replace with real API data
const mockExpenses: Expense[] = [
  { id: "1", amount: 450, description: "Swiggy - Burger King", category: "food", date: new Date(), source: "gmail", merchant: "Swiggy" },
  { id: "2", amount: 1200, description: "Uber Ride to Airport", category: "transport", date: subDays(new Date(), 1), source: "gmail", merchant: "Uber" },
  { id: "3", amount: 299, description: "Netflix Monthly", category: "subscriptions", date: subDays(new Date(), 2), source: "gmail", merchant: "Netflix" },
  { id: "4", amount: 2500, description: "Amazon - Electronics", category: "shopping", date: subDays(new Date(), 3), source: "gmail", merchant: "Amazon" },
  { id: "5", amount: 850, description: "Electricity Bill", category: "utilities", date: subDays(new Date(), 5), source: "manual" },
  { id: "6", amount: 180, description: "Coffee at Starbucks", category: "food", date: subDays(new Date(), 6), source: "quick" },
  { id: "7", amount: 500, description: "Petrol", category: "transport", date: subDays(new Date(), 7), source: "manual" },
  { id: "8", amount: 1500, description: "Doctor Visit", category: "health", date: subDays(new Date(), 10), source: "manual" },
  { id: "9", amount: 3200, description: "Zara - Clothes", category: "shopping", date: subDays(new Date(), 12), source: "gmail" },
  { id: "10", amount: 650, description: "Movie Night", category: "entertainment", date: subDays(new Date(), 14), source: "quick" },
  { id: "11", amount: 4500, description: "Flight Tickets", category: "travel", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "12", amount: 2800, description: "Groceries - BigBasket", category: "food", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "13", amount: 899, description: "Spotify Premium", category: "subscriptions", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "14", amount: 1800, description: "Gym Membership", category: "health", date: subMonths(new Date(), 2), source: "manual" },
  { id: "15", amount: 5500, description: "Furniture - IKEA", category: "housing", date: subMonths(new Date(), 2), source: "gmail" },
  { id: "16", amount: 750, description: "Haircut & Grooming", category: "personal", date: subMonths(new Date(), 3), source: "quick" },
  { id: "17", amount: 3200, description: "Restaurant Dinner", category: "food", date: subMonths(new Date(), 3), source: "gmail" },
  { id: "18", amount: 1100, description: "Metro Card Recharge", category: "transport", date: subMonths(new Date(), 4), source: "manual" },
  { id: "19", amount: 2400, description: "Online Course", category: "entertainment", date: subMonths(new Date(), 4), source: "gmail" },
  { id: "20", amount: 6800, description: "Weekend Trip", category: "travel", date: subMonths(new Date(), 5), source: "manual" },
];

export default function Dashboard() {
  const thisMonthExpenses = mockExpenses.filter(
    (e) => e.date.getMonth() === new Date().getMonth() && e.date.getFullYear() === new Date().getFullYear()
  );
  const lastMonthExpenses = mockExpenses.filter((e) => {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    return e.date.getMonth() === lastMonth.getMonth() && e.date.getFullYear() === lastMonth.getFullYear();
  });

  const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const avgDaily = thisMonthTotal / new Date().getDate();
  const trend = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleQuickExpense = (text: string, category?: string) => {
    console.log("Quick expense:", text, category);
    // todo: remove mock functionality - implement actual expense creation
  };

  return (
    <div className="p-6 space-y-6" data-testid="dashboard-page">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Track and manage your expenses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="This Month"
          value={formatCurrency(thisMonthTotal)}
          trend={Math.round(trend)}
          subtitle="vs last month"
          icon={<Wallet className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Last Month"
          value={formatCurrency(lastMonthTotal)}
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Daily Average"
          value={formatCurrency(Math.round(avgDaily))}
          subtitle="this month"
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryBreakdownChart expenses={mockExpenses} />
        <MonthlyTrendChart expenses={mockExpenses} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ExpenseList
            expenses={mockExpenses.slice(0, 10)}
            onExpenseClick={(expense) => console.log("Clicked:", expense)}
            maxHeight="400px"
          />
        </div>
        <GmailSync
          isConnected={true}
          lastSynced={subDays(new Date(), 0)}
          onSync={() => console.log("Syncing Gmail...")}
        />
      </div>

      <QuickExpenseInput onSubmit={handleQuickExpense} />
    </div>
  );
}
