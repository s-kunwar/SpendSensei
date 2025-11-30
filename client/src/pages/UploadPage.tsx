import { ReceiptUpload } from "@/components/ReceiptUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileImage, Check, Clock, AlertCircle } from "lucide-react";

// todo: remove mock functionality
const recentUploads = [
  { id: 1, name: "receipt_amazon.jpg", status: "processed", amount: 2500, date: "Today" },
  { id: 2, name: "dinner_bill.png", status: "processed", amount: 850, date: "Yesterday" },
  { id: 3, name: "uber_receipt.jpg", status: "pending", amount: null, date: "Yesterday" },
  { id: 4, name: "electricity.jpg", status: "processed", amount: 1200, date: "2 days ago" },
];

export default function UploadPage() {
  const formatCurrency = (amount: number | null) => {
    if (amount === null) return "Processing...";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6" data-testid="upload-page">
      <div>
        <h1 className="text-3xl font-semibold">Upload Receipts</h1>
        <p className="text-muted-foreground mt-1">Scan and extract expense details from images</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ReceiptUpload onUpload={(files) => console.log("Uploaded:", files)} />

        <Card data-testid="upload-tips">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Best Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium">Good lighting</p>
                  <p className="text-sm text-muted-foreground">Make sure the receipt is well-lit and readable</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium">Flat surface</p>
                  <p className="text-sm text-muted-foreground">Place the receipt on a flat surface to avoid shadows</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium">Full capture</p>
                  <p className="text-sm text-muted-foreground">Include all important details: amount, date, merchant</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              <p className="text-sm font-medium">Supported formats:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">JPG</Badge>
                <Badge variant="outline">PNG</Badge>
                <Badge variant="outline">HEIC</Badge>
                <Badge variant="outline">PDF</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="recent-uploads">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileImage className="h-5 w-5" />
            Recent Uploads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentUploads.map((upload) => (
              <div key={upload.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  {upload.status === "processed" ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : upload.status === "pending" ? (
                    <Clock className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  )}
                  <div>
                    <p className="font-medium">{upload.name}</p>
                    <p className="text-sm text-muted-foreground">{upload.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(upload.amount)}</p>
                  <Badge variant={upload.status === "processed" ? "default" : "secondary"} className="text-xs">
                    {upload.status === "processed" ? "Processed" : "Processing"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
