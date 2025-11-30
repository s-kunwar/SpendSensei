import { ExpenseList } from "@/components/ExpenseList";
import { QuickExpenseInput } from "@/components/QuickExpenseInput";
import type { Expense } from "@/components/ExpenseItem";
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
  { id: "11", amount: 4500, description: "Flight Tickets", category: "travel", date: subDays(new Date(), 20), source: "gmail" },
  { id: "12", amount: 2800, description: "Groceries - BigBasket", category: "food", date: subDays(new Date(), 22), source: "gmail" },
  { id: "13", amount: 899, description: "Spotify Premium", category: "subscriptions", date: subDays(new Date(), 25), source: "gmail" },
  { id: "14", amount: 1800, description: "Gym Membership", category: "health", date: subMonths(new Date(), 1), source: "manual" },
  { id: "15", amount: 5500, description: "Furniture - IKEA", category: "housing", date: subMonths(new Date(), 1), source: "gmail" },
  { id: "16", amount: 750, description: "Haircut & Grooming", category: "personal", date: subMonths(new Date(), 1), source: "quick" },
  { id: "17", amount: 3200, description: "Restaurant Dinner", category: "food", date: subMonths(new Date(), 2), source: "gmail" },
  { id: "18", amount: 1100, description: "Metro Card Recharge", category: "transport", date: subMonths(new Date(), 2), source: "manual" },
  { id: "19", amount: 2400, description: "Online Course", category: "entertainment", date: subMonths(new Date(), 2), source: "gmail" },
  { id: "20", amount: 6800, description: "Weekend Trip", category: "travel", date: subMonths(new Date(), 3), source: "manual" },
];

export default function Transactions() {
  return (
    <div className="p-6 space-y-6" data-testid="transactions-page">
      <div>
        <h1 className="text-3xl font-semibold">Transactions</h1>
        <p className="text-muted-foreground mt-1">View and manage all your expenses</p>
      </div>

      <ExpenseList
        expenses={mockExpenses}
        onExpenseClick={(expense) => console.log("Clicked:", expense)}
        maxHeight="calc(100vh - 220px)"
      />

      <QuickExpenseInput onSubmit={(text, category) => console.log("Quick expense:", text, category)} />
    </div>
  );
}
