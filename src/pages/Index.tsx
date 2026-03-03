import { Zap, Activity, Info, BedDouble, Sofa, Utensils } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEnergyData } from "@/hooks/useEnergyData";
import StatCard from "@/components/StatCard";
import BillCard from "@/components/BillCard";
import UsageChart from "@/components/UsageChart";
import LiveUsageChart from "@/components/LiveUsageChart";

export default function Index() {
  const { hourlyLive, monthEnergy, tariff, loading, lastPower, roomNames } = useEnergyData();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Loading energy data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Real-time energy monitoring</p>
      </div>


      {/* 1. Real-Time Line Graph */}
      <LiveUsageChart data={hourlyLive || []} />

      {/* 2 & 3. Total Power & Bill */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title="Total Units This Month"
          value={`${(monthEnergy?.total ?? 0).toFixed(4)} kWh`}
          subtitle="Sum of delta energy"
          icon={Activity}
          color="teal"
        />
        <div className="glass-card p-5 animate-fade-in-up">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-foreground">Bill As Of Now</h3>
            <button
              onClick={() => navigate("/settings")}
              className="p-1 rounded-md hover:bg-secondary transition-colors"
              aria-label="Billing info"
            >
              <Info className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          <BillCard currentUnits={monthEnergy?.total ?? 0} tariff={tariff} compact />
        </div>
      </div>

      {/* 4. Live Power Section */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <Zap className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Current Power Usage</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live power consumption across rooms
            </p>
          </div>
        </div>

        <div className="flex items-end space-x-1 mb-6">
          <span className="text-4xl font-bold tracking-tight text-foreground">
            {lastPower.total.toFixed(1)}
          </span>
          <span className="text-base font-medium text-muted-foreground pb-1">W</span>
        </div>

        <div className="h-px bg-border/50 w-full mb-5" />

        <div className="flex justify-between items-center px-2 sm:px-4">
          <div className="flex flex-col items-center">
            <div className="p-2.5 bg-blue-500/10 rounded-full mb-2">
              <BedDouble className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-xs text-muted-foreground mb-0.5">{roomNames.bedroom}</span>
            <span className="text-sm font-semibold text-foreground">{lastPower.bedroom.toFixed(1)} W</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-2.5 bg-purple-500/10 rounded-full mb-2">
              <Sofa className="w-5 h-5 text-purple-500" />
            </div>
            <span className="text-xs text-muted-foreground mb-0.5">{roomNames.livingRoom}</span>
            <span className="text-sm font-semibold text-foreground">{lastPower.livingRoom.toFixed(1)} W</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-2.5 bg-orange-500/10 rounded-full mb-2">
              <Utensils className="w-5 h-5 text-orange-500" />
            </div>
            <span className="text-xs text-muted-foreground mb-0.5">{roomNames.kitchen}</span>
            <span className="text-sm font-semibold text-foreground">{lastPower.kitchen.toFixed(1)} W</span>
          </div>
        </div>
      </div>
    </div>
  );

}
