import { ExpenseList } from "@/components/ExpenseList";
import { QuickExpenseInput } from "@/components/QuickExpenseInput";
import type { Expense } from "@/components/ExpenseItem";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

export default function Transactions() {
  const { data: expenses = [], isLoading } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="transactions-loading">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const expensesWithDates = expenses.map(e => ({
    ...e,
    date: new Date(e.date),
  }));

  return (
    <div className="p-6 space-y-6" data-testid="transactions-page">
      <div>
        <h1 className="text-3xl font-semibold">Transactions</h1>
        <p className="text-muted-foreground mt-1">View and manage all your expenses</p>
      </div>

      <ExpenseList
        expenses={expensesWithDates}
        onExpenseClick={(expense) => console.log("Clicked:", expense)}
        maxHeight="calc(100vh - 220px)"
      />

      <QuickExpenseInput />
    </div>
  );
}
