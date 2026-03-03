import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { BucketData } from "@/lib/analytics";

interface UsageChartProps {
  daily: BucketData[];
  weekly: BucketData[];
  monthly: BucketData[];
}

type Period = "daily" | "weekly" | "monthly";

export default function UsageChart({ daily, weekly, monthly }: UsageChartProps) {
  const [period, setPeriod] = useState<Period>("daily");

  const dataMap = { daily, weekly, monthly };
  const data = dataMap[period];

  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Energy Usage</h3>
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${period === p
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Container for Mobile */}
      <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
        {/* Enlarge height to 350px for better visibility. Apply a minWidth for all periods. */}
        <div className="h-[350px]" style={{ minWidth: period === "daily" ? "900px" : period === "weekly" ? "500px" : "400px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barCategoryGap="20%" margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(220, 14%, 20%)" }}
                tickLine={false}
                tickMargin={12}
                interval={period === "daily" ? 0 : 0}
                angle={period === "daily" ? -45 : 0}
                textAnchor={period === "daily" ? "end" : "middle"}
              />
              <YAxis
                tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(220, 14%, 20%)" }}
                tickLine={false}
                tickMargin={8}
                label={{ value: "kWh", angle: -90, position: "insideLeft", fill: "hsl(220, 10%, 55%)", fontSize: 11, offset: 0 }}
              />
              <Tooltip
                cursor={{ fill: "hsl(220, 14%, 18%)" }}
                contentStyle={{
                  background: "hsl(220, 18%, 12%)",
                  border: "1px solid hsl(220, 14%, 20%)",
                  borderRadius: 8,
                  color: "hsl(150, 10%, 92%)",
                  fontSize: 12,
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                formatter={(val: number) => [`${val.toFixed(4)} kWh`]}
              />
              {/* Removed stackId so bars appear side-by-side grouped per time period */}
              <Bar dataKey="bedroom" fill="hsl(142, 72%, 50%)" radius={[4, 4, 0, 0]} name="Bedroom" />
              <Bar dataKey="livingRoom" fill="hsl(172, 66%, 50%)" radius={[4, 4, 0, 0]} name="Living Room" />
              <Bar dataKey="kitchen" fill="hsl(25, 95%, 60%)" radius={[4, 4, 0, 0]} name="Kitchen" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
