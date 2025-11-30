import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, RefreshCw, Check, Clock, AlertCircle } from "lucide-react";

interface GmailSyncProps {
  onSync?: () => void;
  lastSynced?: Date;
  isConnected?: boolean;
}

export function GmailSync({ onSync, lastSynced, isConnected = true }: GmailSyncProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncStatus("syncing");
    
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus("success");
      onSync?.();
      
      setTimeout(() => setSyncStatus("idle"), 3000);
    }, 2000);
  };

  const formatLastSynced = (date?: Date) => {
    if (!date) return "Never";
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <Card data-testid="gmail-sync">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Mail className="h-5 w-5 text-red-500" />
            Gmail Receipts
          </CardTitle>
          <Badge variant={isConnected ? "default" : "destructive"} className="text-xs">
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            Last synced: {formatLastSynced(lastSynced)}
          </div>
          {syncStatus === "success" && (
            <div className="flex items-center gap-1 text-green-500">
              <Check className="h-4 w-4" />
              <span>Synced!</span>
            </div>
          )}
        </div>

        <div className="p-4 rounded-lg bg-muted/50 space-y-2">
          <p className="text-sm font-medium">Auto-detect receipts from:</p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">Amazon</Badge>
            <Badge variant="outline" className="text-xs">Zomato</Badge>
            <Badge variant="outline" className="text-xs">Swiggy</Badge>
            <Badge variant="outline" className="text-xs">Uber</Badge>
            <Badge variant="outline" className="text-xs">Flipkart</Badge>
            <Badge variant="outline" className="text-xs">+12 more</Badge>
          </div>
        </div>

        <Button
          className="w-full"
          onClick={handleSync}
          disabled={isSyncing || !isConnected}
          data-testid="button-sync-gmail"
        >
          {isSyncing ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Syncing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Sync Now
            </>
          )}
        </Button>

        {!isConnected && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            Please connect your Gmail account
          </div>
        )}
      </CardContent>
    </Card>
  );
}
