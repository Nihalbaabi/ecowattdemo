import { useState } from "react";
import { Activity, Zap, Clock, Target, AlertTriangle } from "lucide-react";
import { useEnergyData } from "@/hooks/useEnergyData";
import { saveSettings, pushNotification } from "@/lib/firebase";
import RoomBreakdown from "@/components/RoomBreakdown";
import UsageChart from "@/components/UsageChart";
import StatCard from "@/components/StatCard";
import { Progress } from "@/components/ui/progress";

export default function Analytics() {
  const { daily, weekly, monthly, monthEnergy, lastPower, peak, roomNames, unitTarget, loading } = useEnergyData();
  const [localTarget, setLocalTarget] = useState("");
  const [savingTarget, setSavingTarget] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeRooms = [
    { name: roomNames.bedroom, active: lastPower.bedroom > 0 },
    { name: roomNames.livingRoom, active: lastPower.livingRoom > 0 },
    { name: roomNames.kitchen, active: lastPower.kitchen > 0 },
  ];
  const activeCount = activeRooms.filter((r) => r.active).length;

  const activeTarget = unitTarget || 0;
  const currentTotal = monthEnergy?.total ?? 0;
  const targetPercent = activeTarget > 0 ? Math.min((currentTotal / activeTarget) * 100, 100) : 0;
  const exceeded = activeTarget > 0 && currentTotal >= activeTarget;

  const handleSaveTarget = async () => {
    const val = parseFloat(localTarget);
    if (isNaN(val) || val <= 0) return;
    setSavingTarget(true);
    await saveSettings({ unitTarget: val });
    if (currentTotal >= val) {
      await pushNotification({
        type: "target",
        message: `Unit target exceeded! Usage ${currentTotal.toFixed(4)} kWh crossed target ${val} kWh.`,
        timestamp: new Date().toISOString(),
        readStatus: false,
      });
    }
    setSavingTarget(false);
    setLocalTarget("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Analytics</h2>
        <p className="text-sm text-muted-foreground mt-1">Room-wise consumption & insights</p>
      </div>

      {/* Total Units */}
      <StatCard
        title="Total Units This Month"
        value={`${currentTotal.toFixed(4)} kWh`}
        subtitle="Delta energy sum"
        icon={Activity}
        color="teal"
      />

      {/* Historical Usage Charts (Bar Graphs) */}
      <UsageChart daily={daily || []} weekly={weekly || []} monthly={monthly || []} />

      {/* Room Pie Chart */}
      <RoomBreakdown
        bedroom={monthEnergy?.bedroom ?? 0}
        livingRoom={monthEnergy?.livingRoom ?? 0}
        kitchen={monthEnergy?.kitchen ?? 0}
        roomNames={roomNames}
      />

      {/* Active Rooms */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Current Active Rooms ({activeCount}/3)</h3>
        </div>
        <div className="space-y-2">
          {activeRooms.map((room) => (
            <div key={room.name} className="flex items-center justify-between">
              <span className="text-sm text-foreground">{room.name}</span>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${room.active ? "bg-primary pulse-dot" : "bg-muted-foreground/30"}`} />
                <span className={`text-xs font-medium ${room.active ? "text-primary" : "text-muted-foreground"}`}>
                  {room.active ? "Active" : "Idle"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Peak Usage */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5 text-energy-orange" />
          <h3 className="text-sm font-semibold text-foreground">Peak Usage</h3>
        </div>
        {peak ? (
          <div>
            <p className="text-lg font-semibold text-foreground">
              Highest at <span className="text-energy-orange">{peak.hour}</span> in <span className="text-primary">{peak.topRoom}</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Peak energy: {peak.total} kWh · Top room: {peak.topRoomValue} kWh
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Not enough data yet</p>
        )}
      </div>

      {/* Unit Target */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-5 h-5 text-energy-blue" />
          <h3 className="text-sm font-semibold text-foreground">Monthly Unit Target</h3>
        </div>

        {activeTarget > 0 ? (
          <div className="space-y-4">
            {exceeded && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/30">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <span className="text-xs text-destructive font-medium">Target exceeded!</span>
              </div>
            )}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground">{currentTotal.toFixed(4)} / {activeTarget} kWh</span>
                <span className="font-mono text-foreground">{targetPercent.toFixed(0)}%</span>
              </div>
              <Progress value={targetPercent} className="h-3" />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground mb-3">No target set.</p>
        )}

        <div className="mt-4 flex gap-2">
          <input
            type="number"
            placeholder={activeTarget > 0 ? `Current: ${activeTarget} kWh` : "Set target (kWh)"}
            value={localTarget}
            onChange={(e) => setLocalTarget(e.target.value)}
            className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={handleSaveTarget}
            disabled={savingTarget}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {savingTarget ? "..." : "Set"}
          </button>
        </div>
      </div>
    </div>
  );
}
