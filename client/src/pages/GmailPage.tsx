import { GmailSync } from "@/components/GmailSync";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Mail, Check, Clock, AlertTriangle } from "lucide-react";
import { subDays, subHours } from "date-fns";

// todo: remove mock functionality
const recentSyncs = [
  { id: 1, time: subHours(new Date(), 2), receipts: 3, status: "success" },
  { id: 2, time: subDays(new Date(), 1), receipts: 5, status: "success" },
  { id: 3, time: subDays(new Date(), 2), receipts: 0, status: "success" },
  { id: 4, time: subDays(new Date(), 3), receipts: 2, status: "partial" },
];

const supportedMerchants = [
  "Amazon", "Flipkart", "Swiggy", "Zomato", "Uber", "Ola",
  "Netflix", "Spotify", "BookMyShow", "MakeMyTrip", "Myntra",
  "BigBasket", "Paytm", "PhonePe", "Google Play", "Apple"
];

export default function GmailPage() {
  return (
    <div className="p-6 space-y-6" data-testid="gmail-page">
      <div>
        <h1 className="text-3xl font-semibold">Gmail Integration</h1>
        <p className="text-muted-foreground mt-1">Automatically import receipts from your email</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GmailSync
          isConnected={true}
          lastSynced={subHours(new Date(), 2)}
          onSync={() => console.log("Syncing...")}
        />

        <Card data-testid="sync-settings">
          <CardHeader>
            <CardTitle className="text-lg">Sync Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-sync">Auto-sync</Label>
                <p className="text-sm text-muted-foreground">Sync automatically every 6 hours</p>
              </div>
              <Switch id="auto-sync" defaultChecked data-testid="switch-auto-sync" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications">Notifications</Label>
                <p className="text-sm text-muted-foreground">Get notified when new receipts are found</p>
              </div>
              <Switch id="notifications" data-testid="switch-notifications" />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-categorize">Auto-categorize</Label>
                <p className="text-sm text-muted-foreground">Use AI to categorize imported expenses</p>
              </div>
              <Switch id="auto-categorize" defaultChecked data-testid="switch-auto-categorize" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="recent-syncs">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Syncs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentSyncs.map((sync) => (
              <div key={sync.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  {sync.status === "success" ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  )}
                  <div>
                    <p className="font-medium">
                      {sync.receipts === 0 ? "No new receipts" : `${sync.receipts} receipts imported`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {sync.time.toLocaleString()}
                    </p>
                  </div>
                </div>
                <Badge variant={sync.status === "success" ? "default" : "secondary"}>
                  {sync.status === "success" ? "Success" : "Partial"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="supported-merchants">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Supported Merchants
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            We automatically detect and parse receipts from these merchants:
          </p>
          <div className="flex flex-wrap gap-2">
            {supportedMerchants.map((merchant) => (
              <Badge key={merchant} variant="outline">{merchant}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
