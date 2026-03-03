import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  color?: "green" | "teal" | "orange" | "blue";
}

const colorMap = {
  green: "text-energy-green bg-energy-green/10 border-energy-green/20",
  teal: "text-energy-teal bg-energy-teal/10 border-energy-teal/20",
  orange: "text-energy-orange bg-energy-orange/10 border-energy-orange/20",
  blue: "text-energy-blue bg-energy-blue/10 border-energy-blue/20",
};

const valueColorMap = {
  green: "from-energy-green to-energy-teal",
  teal: "from-energy-teal to-energy-blue",
  orange: "from-energy-orange to-energy-yellow",
  blue: "from-energy-blue to-energy-purple",
};

export default function StatCard({ title, value, subtitle, icon: Icon, trend, color = "green" }: StatCardProps) {
  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-lg border ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p
        className="text-2xl md:text-3xl font-bold font-mono tracking-tight bg-clip-text text-transparent"
        style={{
          backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))`,
        }}
      >
        <span className={`bg-gradient-to-r ${valueColorMap[color]} bg-clip-text text-transparent`}>
          {value}
        </span>
      </p>
      {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
    </div>
  );
}
