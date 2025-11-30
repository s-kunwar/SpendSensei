import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "@/components/CategoryIcon";
import { MessageSquare, Send, Sparkles, Clock, Check } from "lucide-react";

// todo: remove mock functionality
const recentQuickEntries = [
  { id: 1, text: "450 on pizza", amount: 450, category: "food" as CategoryType, time: "2 hours ago" },
  { id: 2, text: "200 uber to office", amount: 200, category: "transport" as CategoryType, time: "Yesterday" },
  { id: 3, text: "coffee 180", amount: 180, category: "food" as CategoryType, time: "Yesterday" },
  { id: 4, text: "500 petrol", amount: 500, category: "transport" as CategoryType, time: "2 days ago" },
];

const categories: CategoryType[] = [
  "food", "transport", "entertainment", "shopping", "bills",
  "health", "travel", "subscriptions", "personal", "utilities", "other"
];

export default function QuickEntryPage() {
  const [inputValue, setInputValue] = useState("");
  const [suggestedCategory, setSuggestedCategory] = useState<CategoryType | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const analyzeInput = (text: string) => {
    const lowerText = text.toLowerCase();
    if (lowerText.includes("pizza") || lowerText.includes("food") || lowerText.includes("lunch") || 
        lowerText.includes("dinner") || lowerText.includes("coffee") || lowerText.includes("restaurant")) {
      return "food";
    }
    if (lowerText.includes("uber") || lowerText.includes("ola") || lowerText.includes("petrol") || 
        lowerText.includes("fuel") || lowerText.includes("metro") || lowerText.includes("bus")) {
      return "transport";
    }
    if (lowerText.includes("movie") || lowerText.includes("netflix") || lowerText.includes("spotify")) {
      return "entertainment";
    }
    if (lowerText.includes("amazon") || lowerText.includes("flipkart") || lowerText.includes("shopping")) {
      return "shopping";
    }
    if (lowerText.includes("electricity") || lowerText.includes("wifi") || lowerText.includes("gas")) {
      return "utilities";
    }
    if (lowerText.includes("medicine") || lowerText.includes("doctor") || lowerText.includes("hospital")) {
      return "health";
    }
    return null;
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setSelectedCategory(null);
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
      console.log("Submitting:", inputValue, selectedCategory || suggestedCategory);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setInputValue("");
        setSuggestedCategory(null);
        setSelectedCategory(null);
      }, 2000);
    }
  };

  return (
    <div className="p-6 space-y-6" data-testid="quick-entry-page">
      <div>
        <h1 className="text-3xl font-semibold">Quick Entry</h1>
        <p className="text-muted-foreground mt-1">Log expenses with natural language</p>
      </div>

      <Card data-testid="quick-entry-form">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI-Powered Entry
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Type naturally like you would text a friend. Examples:
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">"208 on pizza"</Badge>
              <Badge variant="outline">"500 uber to airport"</Badge>
              <Badge variant="outline">"coffee 180"</Badge>
              <Badge variant="outline">"1200 amazon order"</Badge>
            </div>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="208 on pizza..."
              value={inputValue}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="flex-1 text-lg h-12"
              data-testid="input-quick-expense-main"
            />
            <Button 
              onClick={handleSubmit} 
              disabled={!inputValue.trim() || showSuccess}
              className="h-12 px-6"
              data-testid="button-submit-expense"
            >
              {showSuccess ? (
                <Check className="h-5 w-5" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>

          {showSuccess && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-3">
              <Check className="h-5 w-5 text-green-500" />
              <span className="text-green-600 dark:text-green-400 font-medium">Expense added successfully!</span>
            </div>
          )}

          {isAnalyzing && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
              Analyzing...
            </div>
          )}

          {suggestedCategory && !isAnalyzing && !showSuccess && (
            <div className="p-4 rounded-lg bg-primary/10 flex items-center gap-3">
              <CategoryIcon category={suggestedCategory} />
              <div className="flex-1">
                <p className="text-sm font-medium">Suggested Category</p>
                <p className="text-sm text-muted-foreground">{getCategoryLabel(suggestedCategory)}</p>
              </div>
              <Badge variant="secondary" className="text-xs">AI</Badge>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Or select category manually:</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={(selectedCategory || suggestedCategory) === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="text-xs"
                  data-testid={`button-select-category-${category}`}
                >
                  {getCategoryLabel(category)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="recent-quick-entries">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Quick Entries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentQuickEntries.map((entry) => (
              <div key={entry.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                <CategoryIcon category={entry.category} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">"{entry.text}"</p>
                  </div>
                  <p className="font-medium mt-1">
                    {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(entry.amount)}
                    <span className="text-sm text-muted-foreground ml-2">{getCategoryLabel(entry.category)}</span>
                  </p>
                </div>
                <span className="text-sm text-muted-foreground">{entry.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
