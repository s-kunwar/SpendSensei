import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CategoryIcon, getCategoryLabel, type CategoryType } from "@/components/CategoryIcon";
import { MessageSquare, Send, Check, AlertCircle, Smartphone, Clock, Loader2, Trash2 } from "lucide-react";

interface ParsedSMS {
  amount: number;
  merchant: string | null;
  accountLast4: string | null;
  transactionType: "debit" | "credit" | "unknown";
  date: Date | null;
  confidence: number;
}

interface ProcessResult {
  parsed: ParsedSMS;
  expense?: {
    id: string;
    amount: number;
    description: string;
    category: CategoryType;
  };
  skipped?: boolean;
  reason?: string;
}

const sampleSMSMessages = [
  "Your A/c XXXX1234 is debited by Rs.450 on 01-12-2024. Info: SWIGGY. Avl Bal: Rs.15,230",
  "INR 1,200.00 spent on HDFC Credit Card XX1234 at UBER on 01-Dec-24",
  "Rs.299 debited from A/c XX5678 for NETFLIX. UPI Ref: 123456789",
  "Dear Customer, Rs.2500 has been debited from your account for Amazon Pay. Balance: Rs.8,750",
  "Your Kotak A/c XX9876 credited with Rs.5000 on 01-12-24. Updated bal: Rs.12,500",
];

export default function SMSImportPage() {
  const [smsText, setSmsText] = useState("");
  const [results, setResults] = useState<ProcessResult[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const processSMSMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/ingest/sms/single", { content });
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
      setSmsText("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Process SMS",
        description: error.message || "Could not extract transaction details",
        variant: "destructive",
      });
    },
  });

  const processBatchMutation = useMutation({
    mutationFn: async (messages: string[]) => {
      const response = await apiRequest("POST", "/api/ingest/sms", {
        messages: messages.map(content => ({ content })),
      });
      return response.json();
    },
    onSuccess: (data: { processed: number; created: number }) => {
      toast({
        title: "Batch Processing Complete",
        description: `Processed ${data.processed} messages, created ${data.created} expenses`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Batch Processing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (smsText.trim()) {
      processSMSMutation.mutate(smsText.trim());
    }
  };

  const handleSampleClick = (sample: string) => {
    setSmsText(sample);
  };

  const handleBatchProcess = () => {
    const messages = smsText.split("\n").filter(line => line.trim().length > 10);
    if (messages.length > 0) {
      processBatchMutation.mutate(messages);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6" data-testid="sms-import-page">
      <div>
        <h1 className="text-3xl font-semibold">SMS Import</h1>
        <p className="text-muted-foreground mt-1">Extract expenses from bank transaction SMS</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="sms-input-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Paste SMS Message
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Paste a bank transaction SMS to extract expense details automatically.
                Supports HDFC, ICICI, SBI, Axis, Kotak, and more.
              </p>
              <Textarea
                placeholder="Paste your bank SMS here...

Example: Your A/c XXXX1234 is debited by Rs.450 on 01-12-2024. Info: SWIGGY"
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                className="min-h-32 text-sm"
                data-testid="textarea-sms-input"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                disabled={!smsText.trim() || processSMSMutation.isPending}
                className="flex-1"
                data-testid="button-process-sms"
              >
                {processSMSMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Process SMS
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleBatchProcess}
                disabled={!smsText.trim() || processBatchMutation.isPending}
                data-testid="button-batch-process"
              >
                Batch Process
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Try a sample:</p>
              <div className="flex flex-wrap gap-2">
                {sampleSMSMessages.slice(0, 3).map((sample, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    className="text-xs h-auto py-1 px-2"
                    onClick={() => handleSampleClick(sample)}
                    data-testid={`button-sample-sms-${i}`}
                  >
                    Sample {i + 1}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="sms-info-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-primary/10">
                  <span className="text-xs font-medium text-primary w-4 h-4 flex items-center justify-center">1</span>
                </div>
                <div>
                  <p className="font-medium">Paste SMS</p>
                  <p className="text-sm text-muted-foreground">Copy transaction SMS from your phone</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-primary/10">
                  <span className="text-xs font-medium text-primary w-4 h-4 flex items-center justify-center">2</span>
                </div>
                <div>
                  <p className="font-medium">AI Extraction</p>
                  <p className="text-sm text-muted-foreground">We extract amount, merchant, and date</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-primary/10">
                  <span className="text-xs font-medium text-primary w-4 h-4 flex items-center justify-center">3</span>
                </div>
                <div>
                  <p className="font-medium">Auto-categorize</p>
                  <p className="text-sm text-muted-foreground">AI suggests the right category</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              <p className="text-sm font-medium">Supported Banks:</p>
              <div className="flex flex-wrap gap-2">
                {["HDFC", "ICICI", "SBI", "Axis", "Kotak", "Yes Bank", "IndusInd", "PNB"].map(bank => (
                  <Badge key={bank} variant="outline" className="text-xs">{bank}</Badge>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-yellow-600 dark:text-yellow-400">Privacy Note</p>
                <p className="text-muted-foreground mt-1">
                  Credit transactions (money received) are automatically skipped as they are not expenses.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {results.length > 0 && (
        <Card data-testid="recent-sms-results">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Imports
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setResults([])}
              data-testid="button-clear-results"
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
                    data-testid={`result-item-${i}`}
                  >
                    {result.expense ? (
                      <>
                        <CategoryIcon category={result.expense.category} />
                        <div className="flex-1">
                          <p className="font-medium">{result.expense.description}</p>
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
