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
import { Plus, Send, Sparkles, Check, Loader2 } from "lucide-react";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "./CategoryIcon";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CategorizationResult {
  amount: number | null;
  description: string;
  category: CategoryType;
  merchant: string | null;
  confidence: number;
}

interface QuickExpenseResponse {
  expense: {
    id: string;
    amount: number;
    description: string;
    category: CategoryType;
  };
  categorization: CategorizationResult;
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

export function QuickExpenseInput() {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [categorization, setCategorization] = useState<CategorizationResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const categorizeMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/ai/categorize", { text });
      return response.json() as Promise<CategorizationResult>;
    },
    onSuccess: (data) => {
      setCategorization(data);
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/ai/quick-expense", { text });
      return response.json() as Promise<QuickExpenseResponse>;
    },
    onSuccess: (data) => {
      setShowSuccess(true);
      toast({
        title: "Expense Added",
        description: `₹${data.expense.amount} - ${data.expense.description}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      setTimeout(() => {
        setShowSuccess(false);
        setInputValue("");
        setCategorization(null);
        setSelectedCategory(null);
        setOpen(false);
      }, 1500);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add expense",
        description: error.message || "Could not process your input",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setSelectedCategory(null);
    if (value.length > 3) {
      categorizeMutation.mutate(value);
    } else {
      setCategorization(null);
    }
  };

  const handleSubmit = () => {
    if (inputValue.trim() && !submitMutation.isPending) {
      submitMutation.mutate(inputValue);
    }
  };

  const handleCategorySelect = (category: CategoryType) => {
    setSelectedCategory(category);
  };

  const suggestedCategory = selectedCategory || categorization?.category;
  const isAnalyzing = categorizeMutation.isPending;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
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
                disabled={submitMutation.isPending || showSuccess}
                data-testid="input-quick-expense"
              />
              <Button 
                onClick={handleSubmit} 
                disabled={!inputValue.trim() || submitMutation.isPending || showSuccess}
                data-testid="button-submit-quick-expense"
              >
                {submitMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : showSuccess ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {showSuccess && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-green-600 dark:text-green-400 font-medium">Expense added successfully!</span>
            </div>
          )}

          {isAnalyzing && !showSuccess && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
              Analyzing with AI...
            </div>
          )}

          {categorization && !isAnalyzing && !showSuccess && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10">
                <CategoryIcon category={categorization.category} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{categorization.description}</p>
                    <Badge variant="secondary" className="text-xs">AI</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getCategoryLabel(categorization.category)}
                    {categorization.merchant && ` • ${categorization.merchant}`}
                  </p>
                </div>
                {categorization.amount && (
                  <p className="font-semibold">{formatCurrency(categorization.amount)}</p>
                )}
              </div>
              {categorization.confidence < 0.7 && (
                <p className="text-xs text-muted-foreground">
                  Low confidence - you may want to select a category manually
                </p>
              )}
            </div>
          )}

          {!showSuccess && (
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
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
