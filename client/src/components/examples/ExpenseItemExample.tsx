import { ExpenseItem, type Expense } from "../ExpenseItem";
import { subDays } from "date-fns";

const mockExpenses: Expense[] = [
  { id: "1", amount: 450, description: "Swiggy - Burger King", category: "food", date: new Date(), source: "gmail", merchant: "Swiggy" },
  { id: "2", amount: 1200, description: "Uber Ride to Airport", category: "transport", date: subDays(new Date(), 1), source: "gmail", merchant: "Uber" },
  { id: "3", amount: 299, description: "Netflix Monthly", category: "subscriptions", date: subDays(new Date(), 2), source: "gmail", merchant: "Netflix" },
];

export default function ExpenseItemExample() {
  return (
    <div className="border rounded-lg">
      {mockExpenses.map((expense) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          onClick={() => console.log("Clicked:", expense.description)}
        />
      ))}
    </div>
  );
}
