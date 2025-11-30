import { StatCard } from "../StatCard";
import { Wallet, TrendingUp, Calendar } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
      <StatCard
        title="This Month"
        value="₹15,420"
        trend={12}
        subtitle="vs last month"
        icon={<Wallet className="h-5 w-5 text-primary" />}
      />
      <StatCard
        title="Last Month"
        value="₹13,750"
        icon={<Calendar className="h-5 w-5 text-primary" />}
      />
      <StatCard
        title="Daily Average"
        value="₹514"
        subtitle="this month"
        icon={<TrendingUp className="h-5 w-5 text-primary" />}
      />
    </div>
  );
}
