import { Bell, AlertTriangle, Info, Zap, Target } from "lucide-react";
import { useEnergyData } from "@/hooks/useEnergyData";

export default function Notifications() {
  const { notifications, loading } = useEnergyData();

  const allNotifs = [...notifications].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const iconMap: Record<string, React.ReactNode> = {
    slab: <AlertTriangle className="w-5 h-5 text-energy-yellow" />,
    budget: <Zap className="w-5 h-5 text-destructive" />,
    target: <Target className="w-5 h-5 text-energy-blue" />,
    info: <Info className="w-5 h-5 text-energy-teal" />,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Alerts & Notifications</h2>
        <p className="text-sm text-muted-foreground mt-1">Budget, target & slab alerts</p>
      </div>

      {allNotifs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {allNotifs.map((n, i) => (
            <div key={i} className="glass-card p-4 flex items-start gap-3 animate-fade-in-up" style={{ animationDelay: `${i * 0.03}s` }}>
              <div className="flex-shrink-0 mt-0.5">{iconMap[n.type] || iconMap.info}</div>
              <div className="flex-1">
                <p className="text-sm text-foreground">{n.message}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(n.timestamp).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
