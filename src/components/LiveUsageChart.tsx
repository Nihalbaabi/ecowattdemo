import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { BucketData } from "@/lib/analytics";

interface LiveUsageChartProps {
    data: BucketData[];
}

export default function LiveUsageChart({ data }: LiveUsageChartProps) {
    return (
        <div className="glass-card p-5 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">Live Hourly Usage (Today)</h3>
            </div>

            {/* Scrollable Container for Mobile */}
            <div className="w-full overflow-x-auto pb-2 custom-scrollbar">
                <div className="h-[350px]" style={{ minWidth: "900px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                            <defs>
                                <linearGradient id="colorBedroom" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(142, 72%, 50%)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(142, 72%, 50%)" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorLivingRoom" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(172, 66%, 50%)" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorKitchen" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(25, 95%, 60%)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(25, 95%, 60%)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 11 }}
                                axisLine={{ stroke: "hsl(220, 14%, 20%)" }}
                                tickLine={false}
                                tickMargin={12}
                                interval={0}
                                angle={-45}
                                textAnchor="end"
                            />
                            <YAxis
                                tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 11 }}
                                axisLine={{ stroke: "hsl(220, 14%, 20%)" }}
                                tickLine={false}
                                tickMargin={8}
                                label={{ value: "kWh", angle: -90, position: "insideLeft", fill: "hsl(220, 10%, 55%)", fontSize: 11, offset: 0 }}
                            />
                            <Tooltip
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
                            <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "12px" }} />
                            <Area type="monotone" dataKey="bedroom" stroke="hsl(142, 72%, 50%)" fill="url(#colorBedroom)" strokeWidth={3} dot={false} activeDot={false} name="Bedroom" />
                            <Area type="monotone" dataKey="livingRoom" stroke="hsl(172, 66%, 50%)" fill="url(#colorLivingRoom)" strokeWidth={3} dot={false} activeDot={false} name="Living Room" />
                            <Area type="monotone" dataKey="kitchen" stroke="hsl(25, 95%, 60%)" fill="url(#colorKitchen)" strokeWidth={3} dot={false} activeDot={false} name="Kitchen" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
