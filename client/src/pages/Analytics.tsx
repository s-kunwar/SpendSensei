import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryBreakdownChart } from "@/components/CategoryBreakdownChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";
import { StatCard } from "@/components/StatCard";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "@/components/CategoryIcon";
import type { Expense } from "@/components/ExpenseItem";
import { TrendingUp, TrendingDown, Target, PiggyBank, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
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

const defaultBudgets: { category: CategoryType; budget: number }[] = [
  { category: "food", budget: 8000 },
  { category: "transport", budget: 3000 },
  { category: "entertainment", budget: 2000 },
  { category: "shopping", budget: 5000 },
  { category: "subscriptions", budget: 1500 },
];

export default function Analytics() {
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
      <div className="flex items-center justify-center h-full" data-testid="analytics-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const expensesWithDates = expenses.map(e => ({
    ...e,
    date: new Date(e.date),
  }));

  const allTimeTotal = expensesWithDates.reduce((sum, e) => sum + e.amount, 0);

  const budgets = defaultBudgets.map(b => ({
    ...b,
    spent: stats?.categoryBreakdown[b.category] || 0,
  }));

  const totalBudget = budgets.reduce((sum, b) => sum + b.budget, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  const merchantCounts: Record<string, { amount: number; count: number }> = {};
  for (const expense of expensesWithDates) {
    const merchant = expense.merchant || "Unknown";
    if (!merchantCounts[merchant]) {
      merchantCounts[merchant] = { amount: 0, count: 0 };
    }
    merchantCounts[merchant].amount += expense.amount;
    merchantCounts[merchant].count += 1;
  }

  const topMerchants = Object.entries(merchantCounts)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const sourceCounts = stats?.sourceBreakdown || {};
  const totalSourceCount = Object.values(sourceCounts).reduce((sum, count) => sum + count, 0);

  return (
    <div className="p-6 space-y-6" data-testid="analytics-page">
      <div>
        <h1 className="text-3xl font-semibold">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into your spending patterns</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="This Month"
          value={formatCurrency(stats?.thisMonth || 0)}
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Last Month"
          value={formatCurrency(stats?.lastMonth || 0)}
          icon={<TrendingDown className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Budget Used"
          value={totalBudget > 0 ? `${Math.round((totalSpent / totalBudget) * 100)}%` : "0%"}
          subtitle={`${formatCurrency(totalSpent)} of ${formatCurrency(totalBudget)}`}
          icon={<Target className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="All Time"
          value={formatCurrency(allTimeTotal)}
          icon={<PiggyBank className="h-5 w-5 text-primary" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryBreakdownChart expenses={expensesWithDates} />
        <MonthlyTrendChart expenses={expensesWithDates} />
      </div>

      <Card data-testid="budget-tracking">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="h-5 w-5" />
            Budget Tracking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {budgets.map(({ category, budget, spent }) => {
            const percentage = Math.min((spent / budget) * 100, 100);
            const isOverBudget = spent > budget;

            return (
              <div key={category} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={category} />
                    <div>
                      <p className="font-medium">{getCategoryLabel(category)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(spent)} of {formatCurrency(budget)}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${isOverBudget ? "text-red-500" : "text-green-500"}`}>
                    {isOverBudget ? `+${formatCurrency(spent - budget)}` : formatCurrency(budget - spent) + " left"}
                  </span>
                </div>
                <Progress
                  value={percentage}
                  className={`h-2 ${isOverBudget ? "[&>div]:bg-red-500" : ""}`}
                />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="top-merchants">
          <CardHeader>
            <CardTitle className="text-lg">Top Merchants</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topMerchants.length === 0 ? (
              <p className="text-muted-foreground text-sm">No merchant data available</p>
            ) : (
              topMerchants.map((merchant, i) => (
                <div key={merchant.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-6">{i + 1}.</span>
                    <div>
                      <p className="font-medium">{merchant.name}</p>
                      <p className="text-sm text-muted-foreground">{merchant.count} transactions</p>
                    </div>
                  </div>
                  <span className="font-semibold">{formatCurrency(merchant.amount)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card data-testid="expense-sources">
          <CardHeader>
            <CardTitle className="text-lg">Expense Sources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(sourceCounts).length === 0 ? (
              <p className="text-muted-foreground text-sm">No source data available</p>
            ) : (
              Object.entries(sourceCounts).map(([source, count]) => {
                const percentage = totalSourceCount > 0 ? Math.round((count / totalSourceCount) * 100) : 0;
                const sourceLabels: Record<string, string> = {
                  gmail: "Gmail Receipts",
                  sms: "SMS Messages",
                  notification: "Notifications",
                  quick: "Quick Entry",
                  manual: "Manual Entry",
                };
                return (
                  <div key={source} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{sourceLabels[source] || source}</span>
                      <span className="text-sm text-muted-foreground">{count} expenses</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
