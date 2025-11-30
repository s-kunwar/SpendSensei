import { CategoryIcon, getCategoryLabel, type CategoryType } from "./CategoryIcon";
import { format } from "date-fns";

export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: CategoryType;
  date: Date;
  source: "gmail" | "manual" | "quick" | "sms";
  merchant?: string;
}

interface ExpenseItemProps {
  expense: Expense;
  onClick?: () => void;
}

export function ExpenseItem({ expense, onClick }: ExpenseItemProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      className="flex items-center gap-4 p-4 border-b last:border-b-0 hover-elevate cursor-pointer"
      onClick={onClick}
      data-testid={`expense-item-${expense.id}`}
    >
      <CategoryIcon category={expense.category} />
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{expense.description}</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{getCategoryLabel(expense.category)}</span>
          <span>•</span>
          <span>{format(expense.date, "MMM d, yyyy")}</span>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold text-lg">{formatCurrency(expense.amount)}</p>
        {expense.source && (
          <span className="text-xs text-muted-foreground capitalize">
            via {expense.source}
          </span>
        )}
      </div>
    </div>
  );
}
