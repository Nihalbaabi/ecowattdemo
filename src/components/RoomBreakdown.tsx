import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { RoomNames, DEFAULT_ROOM_NAMES } from "@/lib/firebase";

interface RoomBreakdownProps {
  bedroom: number;
  livingRoom: number;
  kitchen: number;
  roomNames?: RoomNames;
}

const ROOM_COLORS = [
  "hsl(142, 72%, 50%)",
  "hsl(172, 66%, 50%)",
  "hsl(25, 95%, 60%)",
];

export default function RoomBreakdown({ bedroom, livingRoom, kitchen, roomNames = DEFAULT_ROOM_NAMES }: RoomBreakdownProps) {
  const total = bedroom + livingRoom + kitchen;
  const data = [
    { name: roomNames.bedroom, value: Math.round(bedroom * 1000) / 1000, pct: total > 0 ? Math.round((bedroom / total) * 100) : 0 },
    { name: roomNames.livingRoom, value: Math.round(livingRoom * 1000) / 1000, pct: total > 0 ? Math.round((livingRoom / total) * 100) : 0 },
    { name: roomNames.kitchen, value: Math.round(kitchen * 1000) / 1000, pct: total > 0 ? Math.round((kitchen / total) * 100) : 0 },
  ];

  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <h3 className="text-sm font-semibold text-foreground mb-4">Room-wise Consumption</h3>
      <div className="flex items-center gap-6">
        <div className="w-32 h-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={55}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={ROOM_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "hsl(220, 18%, 12%)", border: "1px solid hsl(220, 14%, 20%)", borderRadius: 8, color: "hsl(150, 10%, 92%)" }}
                formatter={(val: number) => `${val} kWh`}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex-1 space-y-3">
          {data.map((room, i) => (
            <div key={room.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: ROOM_COLORS[i] }} />
                <span className="text-sm text-foreground">{room.name}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono font-semibold text-foreground">{room.value} kWh</span>
                <span className="text-xs text-muted-foreground ml-2">({room.pct}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
