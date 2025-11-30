import { GmailSync } from "../GmailSync";
import { subHours } from "date-fns";

export default function GmailSyncExample() {
  return (
    <GmailSync
      isConnected={true}
      lastSynced={subHours(new Date(), 2)}
      onSync={() => console.log("Syncing Gmail...")}
    />
  );
}
