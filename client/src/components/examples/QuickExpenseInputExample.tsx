import { QuickExpenseInput } from "../QuickExpenseInput";

export default function QuickExpenseInputExample() {
  return (
    <div className="h-96 relative">
      <p className="text-center text-muted-foreground p-4">Click the + button in the bottom right</p>
      <QuickExpenseInput onSubmit={(text, category) => console.log("Quick expense:", text, category)} />
    </div>
  );
}
