import { StatCard } from "@/components/StatCard";
import { ExpenseList } from "@/components/ExpenseList";
import { CategoryBreakdownChart } from "@/components/CategoryBreakdownChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";
import { GmailSync } from "@/components/GmailSync";
import { QuickExpenseInput } from "@/components/QuickExpenseInput";
import type { Expense } from "@/components/ExpenseItem";
import { Wallet, TrendingUp, Calendar, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface Stats {
  thisMonth: number;
  lastMonth: number;
  trend: number;
  dailyAverage: number;
  categoryBreakdown: Record<string, number>;
  sourceBreakdown: Record<string, number>;
  totalExpenses: number;
}

export default function Dashboard() {
  const { data: expenses = [], isLoading: expensesLoading } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (expensesLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="dashboard-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const expensesWithDates = expenses.map(e => ({
    ...e,
    date: new Date(e.date),
  }));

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
          value={formatCurrency(stats?.thisMonth || 0)}
          trend={stats?.trend || 0}
          subtitle="vs last month"
          icon={<Wallet className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Last Month"
          value={formatCurrency(stats?.lastMonth || 0)}
          icon={<Calendar className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Daily Average"
          value={formatCurrency(stats?.dailyAverage || 0)}
          subtitle="this month"
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryBreakdownChart expenses={expensesWithDates} />
        <MonthlyTrendChart expenses={expensesWithDates} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ExpenseList
            expenses={expensesWithDates.slice(0, 10)}
            onExpenseClick={(expense) => console.log("Clicked:", expense)}
            maxHeight="400px"
          />
        </div>
        <GmailSync
          isConnected={true}
          lastSynced={new Date()}
          onSync={() => console.log("Syncing Gmail...")}
        />
      </div>

      <QuickExpenseInput />
    </div>
  );
}
