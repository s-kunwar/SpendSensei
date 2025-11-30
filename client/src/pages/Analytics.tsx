import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryBreakdownChart } from "@/components/CategoryBreakdownChart";
import { MonthlyTrendChart } from "@/components/MonthlyTrendChart";
import { StatCard } from "@/components/StatCard";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "@/components/CategoryIcon";
import type { Expense } from "@/components/ExpenseItem";
import { TrendingUp, TrendingDown, Target, PiggyBank } from "lucide-react";
import { subDays, subMonths } from "date-fns";
import { Progress } from "@/components/ui/progress";

// todo: remove mock functionality - replace with real API data
const mockExpenses: Expense[] = [
  { id: "1", amount: 450, description: "Swiggy - Burger King", category: "food", date: new Date(), source: "gmail" },
  { id: "2", amount: 1200, description: "Uber Ride", category: "transport", date: subDays(new Date(), 1), source: "gmail" },
  { id: "3", amount: 299, description: "Netflix", category: "subscriptions", date: subDays(new Date(), 2), source: "gmail" },
  { id: "4", amount: 2500, description: "Amazon", category: "shopping", date: subDays(new Date(), 3), source: "gmail" },
  { id: "5", amount: 850, description: "Electricity", category: "utilities", date: subDays(new Date(), 5), source: "manual" },
  { id: "6", amount: 180, description: "Coffee", category: "food", date: subDays(new Date(), 6), source: "quick" },
  { id: "7", amount: 500, description: "Petrol", category: "transport", date: subDays(new Date(), 7), source: "manual" },
  { id: "8", amount: 1500, description: "Doctor", category: "health", date: subDays(new Date(), 10), source: "manual" },
  { id: "9", amount: 3200, description: "Clothes", category: "shopping", date: subDays(new Date(), 12), source: "gmail" },
  { id: "10", amount: 650, description: "Movies", category: "entertainment", date: subDays(new Date(), 14), source: "quick" },
  { id: "11", amount: 4500, description: "Flight", category: "travel", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "12", amount: 2800, description: "Groceries", category: "food", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "13", amount: 899, description: "Spotify", category: "subscriptions", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "14", amount: 1800, description: "Gym", category: "health", date: subMonths(new Date(), 2), source: "manual" },
  { id: "15", amount: 5500, description: "Furniture", category: "housing", date: subMonths(new Date(), 2), source: "gmail" },
];

// todo: remove mock functionality
const budgets: { category: CategoryType; budget: number; spent: number }[] = [
  { category: "food", budget: 8000, spent: 6430 },
  { category: "transport", budget: 3000, spent: 1700 },
  { category: "entertainment", budget: 2000, spent: 650 },
  { category: "shopping", budget: 5000, spent: 5700 },
  { category: "subscriptions", budget: 1500, spent: 1198 },
];

export default function Analytics() {
  const thisMonthTotal = mockExpenses
    .filter((e) => e.date.getMonth() === new Date().getMonth())
    .reduce((sum, e) => sum + e.amount, 0);

  const lastMonthTotal = mockExpenses
    .filter((e) => {
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return e.date.getMonth() === lastMonth.getMonth();
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const allTimeTotal = mockExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalBudget = budgets.reduce((sum, b) => sum + b.budget, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6" data-testid="analytics-page">
      <div>
        <h1 className="text-3xl font-semibold">Analytics</h1>
        <p className="text-muted-foreground mt-1">Insights into your spending patterns</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="This Month"
          value={formatCurrency(thisMonthTotal)}
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Last Month"
          value={formatCurrency(lastMonthTotal)}
          icon={<TrendingDown className="h-5 w-5 text-primary" />}
        />
        <StatCard
          title="Budget Used"
          value={`${Math.round((totalSpent / totalBudget) * 100)}%`}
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
        <CategoryBreakdownChart expenses={mockExpenses} />
        <MonthlyTrendChart expenses={mockExpenses} />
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
            {[
              { name: "Amazon", amount: 8500, count: 4 },
              { name: "Swiggy", amount: 4200, count: 12 },
              { name: "Uber", amount: 3800, count: 8 },
              { name: "Netflix", amount: 1497, count: 5 },
              { name: "Flipkart", amount: 2200, count: 2 },
            ].map((merchant, i) => (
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
            ))}
          </CardContent>
        </Card>

        <Card data-testid="expense-sources">
          <CardHeader>
            <CardTitle className="text-lg">Expense Sources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { source: "Gmail Receipts", count: 45, percentage: 60 },
              { source: "Quick Entry", count: 20, percentage: 27 },
              { source: "Manual Entry", count: 10, percentage: 13 },
            ].map((item) => (
              <div key={item.source} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item.source}</span>
                  <span className="text-sm text-muted-foreground">{item.count} expenses</span>
                </div>
                <Progress value={item.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
