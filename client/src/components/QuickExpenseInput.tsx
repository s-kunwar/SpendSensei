import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Send, Sparkles } from "lucide-react";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "./CategoryIcon";

interface QuickExpenseInputProps {
  onSubmit?: (text: string, suggestedCategory?: CategoryType) => void;
}

const categories: CategoryType[] = [
  "food",
  "transport",
  "entertainment",
  "shopping",
  "bills",
  "health",
  "travel",
  "subscriptions",
  "personal",
  "utilities",
  "other",
];

export function QuickExpenseInput({ onSubmit }: QuickExpenseInputProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [suggestedCategory, setSuggestedCategory] = useState<CategoryType | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeInput = (text: string) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes("pizza") || lowerText.includes("food") || lowerText.includes("lunch") || lowerText.includes("dinner") || lowerText.includes("coffee") || lowerText.includes("restaurant")) {
      return "food";
    }
    if (lowerText.includes("uber") || lowerText.includes("ola") || lowerText.includes("petrol") || lowerText.includes("fuel") || lowerText.includes("metro") || lowerText.includes("bus")) {
      return "transport";
    }
    if (lowerText.includes("movie") || lowerText.includes("netflix") || lowerText.includes("spotify") || lowerText.includes("game")) {
      return "entertainment";
    }
    if (lowerText.includes("amazon") || lowerText.includes("flipkart") || lowerText.includes("shopping") || lowerText.includes("clothes")) {
      return "shopping";
    }
    if (lowerText.includes("electricity") || lowerText.includes("wifi") || lowerText.includes("internet") || lowerText.includes("gas")) {
      return "utilities";
    }
    if (lowerText.includes("medicine") || lowerText.includes("doctor") || lowerText.includes("hospital") || lowerText.includes("pharmacy")) {
      return "health";
    }
    return null;
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    if (value.length > 3) {
      setIsAnalyzing(true);
      setTimeout(() => {
        const category = analyzeInput(value);
        setSuggestedCategory(category);
        setIsAnalyzing(false);
      }, 300);
    } else {
      setSuggestedCategory(null);
    }
  };

  const handleSubmit = () => {
    if (inputValue.trim()) {
      onSubmit?.(inputValue, suggestedCategory || undefined);
      setInputValue("");
      setSuggestedCategory(null);
      setOpen(false);
    }
  };

  const handleCategorySelect = (category: CategoryType) => {
    setSuggestedCategory(category);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
          data-testid="button-quick-expense"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Quick Expense Entry
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Type naturally like "208 on pizza" or "500 for uber"
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="208 on pizza..."
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="flex-1 text-lg"
                autoFocus
                data-testid="input-quick-expense"
              />
              <Button onClick={handleSubmit} disabled={!inputValue.trim()} data-testid="button-submit-quick-expense">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {isAnalyzing && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
              Analyzing...
            </div>
          )}

          {suggestedCategory && !isAnalyzing && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10">
              <CategoryIcon category={suggestedCategory} />
              <div className="flex-1">
                <p className="text-sm font-medium">Suggested Category</p>
                <p className="text-sm text-muted-foreground">{getCategoryLabel(suggestedCategory)}</p>
              </div>
              <Badge variant="secondary" className="text-xs">AI</Badge>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Or select category:</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={suggestedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCategorySelect(category)}
                  className="text-xs"
                  data-testid={`button-category-${category}`}
                >
                  {getCategoryLabel(category)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
