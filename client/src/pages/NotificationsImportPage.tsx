import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "@/components/CategoryIcon";
import { Bell, Send, Check, AlertCircle, Clock, Loader2, Trash2, Smartphone } from "lucide-react";

interface ParsedNotification {
  amount: number;
  merchant: string | null;
  appName: string;
  transactionType: "debit" | "credit" | "unknown";
  category: CategoryType;
  confidence: number;
}

interface ProcessResult {
  parsed: ParsedNotification;
  expense?: {
    id: string;
    amount: number;
    description: string;
    category: CategoryType;
  };
  skipped?: boolean;
  reason?: string;
}

const paymentApps = [
  { value: "Google Pay", label: "Google Pay" },
  { value: "PhonePe", label: "PhonePe" },
  { value: "Paytm", label: "Paytm" },
  { value: "Amazon Pay", label: "Amazon Pay" },
  { value: "CRED", label: "CRED" },
  { value: "WhatsApp Pay", label: "WhatsApp Pay" },
  { value: "BHIM", label: "BHIM UPI" },
  { value: "Other", label: "Other" },
];

const sampleNotifications = [
  { appName: "Google Pay", content: "Paid Rs.450 to Swiggy" },
  { appName: "PhonePe", content: "Payment of ₹1,200 successful to Uber" },
  { appName: "Paytm", content: "Rs.299 paid to Netflix for subscription" },
  { appName: "CRED", content: "Credit card bill payment of Rs.5,000 successful" },
];

export default function NotificationsImportPage() {
  const [appName, setAppName] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [results, setResults] = useState<ProcessResult[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const processNotificationMutation = useMutation({
    mutationFn: async (data: { appName: string; title?: string; content: string }) => {
      const response = await apiRequest("POST", "/api/ingest/notifications/single", data);
      return response.json();
    },
    onSuccess: (data: ProcessResult) => {
      setResults(prev => [data, ...prev]);
      if (data.skipped) {
        toast({
          title: "Transaction Skipped",
          description: data.reason || "This appears to be a credit, not an expense",
        });
      } else if (data.expense) {
        toast({
          title: "Expense Added",
          description: `₹${data.expense.amount} - ${data.expense.description}`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      }
      setContent("");
      setTitle("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Process Notification",
        description: error.message || "Could not extract transaction details",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (appName && content.trim()) {
      processNotificationMutation.mutate({
        appName,
        title: title.trim() || undefined,
        content: content.trim(),
      });
    }
  };

  const handleSampleClick = (sample: { appName: string; content: string }) => {
    setAppName(sample.appName);
    setContent(sample.content);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6" data-testid="notifications-import-page">
      <div>
        <h1 className="text-3xl font-semibold">Notification Import</h1>
        <p className="text-muted-foreground mt-1">Extract expenses from payment app notifications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="notification-input-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Enter Notification Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="app-name">Payment App</Label>
              <Select value={appName} onValueChange={setAppName}>
                <SelectTrigger data-testid="select-app-name">
                  <SelectValue placeholder="Select payment app" />
                </SelectTrigger>
                <SelectContent>
                  {paymentApps.map(app => (
                    <SelectItem key={app.value} value={app.value}>{app.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Notification Title (Optional)</Label>
              <Input
                id="title"
                placeholder="e.g., Payment Successful"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="input-notification-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Notification Content</Label>
              <Textarea
                id="content"
                placeholder="e.g., Paid Rs.450 to Swiggy"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-24"
                data-testid="textarea-notification-content"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={!appName || !content.trim() || processNotificationMutation.isPending}
              className="w-full"
              data-testid="button-process-notification"
            >
              {processNotificationMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Add Expense
                </>
              )}
            </Button>

            <div className="space-y-2">
              <p className="text-sm font-medium">Try a sample:</p>
              <div className="grid grid-cols-2 gap-2">
                {sampleNotifications.map((sample, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="text-xs h-auto py-2 justify-start"
                    onClick={() => handleSampleClick(sample)}
                    data-testid={`button-sample-notification-${i}`}
                  >
                    <div className="text-left">
                      <p className="font-medium">{sample.appName}</p>
                      <p className="text-muted-foreground truncate">{sample.content.slice(0, 25)}...</p>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="notification-info-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              Supported Payment Apps
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We support notifications from all major Indian payment apps:
            </p>

            <div className="grid grid-cols-2 gap-3">
              {[
                { name: "Google Pay", color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
                { name: "PhonePe", color: "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
                { name: "Paytm", color: "bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400" },
                { name: "Amazon Pay", color: "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" },
                { name: "CRED", color: "bg-slate-100 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400" },
                { name: "WhatsApp Pay", color: "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" },
              ].map(app => (
                <div key={app.name} className={`p-3 rounded-lg ${app.color}`}>
                  <p className="font-medium text-sm">{app.name}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              <p className="text-sm font-medium">What we extract:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" /> Transaction amount
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" /> Merchant/recipient name
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" /> Transaction type (paid/received)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" /> Auto-categorization
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-lg bg-primary/10 flex items-start gap-3">
              <Bell className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium">Pro Tip</p>
                <p className="text-muted-foreground mt-1">
                  On Android, you can use automation apps to forward payment notifications directly to this page.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {results.length > 0 && (
        <Card data-testid="recent-notification-results">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Imports
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setResults([])}
              data-testid="button-clear-notification-results"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-4">
                {results.map((result, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-4 p-4 rounded-lg ${
                      result.skipped ? "bg-muted/30" : "bg-muted/50"
                    }`}
                    data-testid={`notification-result-item-${i}`}
                  >
                    {result.expense ? (
                      <>
                        <CategoryIcon category={result.expense.category} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{result.expense.description}</p>
                            <Badge variant="outline" className="text-xs">{result.parsed.appName}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {getCategoryLabel(result.expense.category)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">{formatCurrency(result.expense.amount)}</p>
                          <div className="flex items-center gap-1 text-green-500 text-sm">
                            <Check className="h-4 w-4" />
                            Added
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                          <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">
                            {result.parsed.transactionType === "credit" ? "Credit Transaction" : "Skipped"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {result.reason || `₹${result.parsed.amount} - Not tracked as expense`}
                          </p>
                        </div>
                        <Badge variant="secondary">Skipped</Badge>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
