import { useState } from "react";
import { IndianRupee, TrendingUp, Target, AlertTriangle, Download, Share2 } from "lucide-react";
import { useEnergyData } from "@/hooks/useEnergyData";
import { calculateSlabBill, predictMonthlyBill, getDaysInMonth, getCurrentSlab, getBillBreakdown } from "@/lib/billing";
import { saveSettings, pushNotification } from "@/lib/firebase";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogHeader } from "@/components/ui/dialog";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts";

export default function MoneyManagement() {
  const { monthEnergy, tariff, budget, loading } = useEnergyData();
  const [localBudget, setLocalBudget] = useState<string>("");
  const [savingBudget, setSavingBudget] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const now = new Date();
  const daysPassed = now.getDate();
  const totalDays = getDaysInMonth(now.getFullYear(), now.getMonth());
  const currentMonthTotal = monthEnergy?.total ?? 0;
  const currentBill = calculateSlabBill(currentMonthTotal, tariff);
  const { predictedUnits, predictedBill, dailyAvg } = predictMonthlyBill(
    currentMonthTotal, daysPassed, totalDays, tariff
  );
  const slab = getCurrentSlab(currentMonthTotal);

  const expectedBreakdown = getBillBreakdown(predictedUnits, tariff);
  const pieData = [
    { name: "Energy Charges", value: expectedBreakdown.energyCharges, color: "#3b82f6" },
    { name: "Fixed Charges", value: expectedBreakdown.fixedCharges, color: "#f97316" },
    { name: "Electricity Duty", value: expectedBreakdown.duty, color: "#eab308" },
    { name: "Fuel Surcharge", value: expectedBreakdown.surcharge, color: "#ef4444" },
  ];

  const handleDownload = () => {
    window.print();
  };

  const handleShare = () => {
    const text = `EcoWatt Monthly Report\nPredicted Bill: ₹${predictedBill.toFixed(2)}\nUnits: ${predictedUnits.toFixed(2)} kWh\nStay smart, save energy!`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const activeBudget = budget || 0;
  const budgetUsedPercent = activeBudget > 0 ? Math.min((currentBill / activeBudget) * 100, 100) : 0;
  const remaining = activeBudget > 0 ? Math.max(activeBudget - currentBill, 0) : 0;
  const exceeded = activeBudget > 0 && currentBill >= activeBudget;

  const handleSaveBudget = async () => {
    const val = parseFloat(localBudget);
    if (isNaN(val) || val <= 0) return;
    setSavingBudget(true);
    await saveSettings({ budget: val });
    if (currentBill >= val) {
      await pushNotification({
        type: "budget",
        message: `Budget exceeded! Your bill ₹${currentBill.toFixed(2)} has crossed your budget of ₹${val.toFixed(2)}.`,
        timestamp: new Date().toISOString(),
        readStatus: false,
      });
    }
    setSavingBudget(false);
    setLocalBudget("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Money Management</h2>
        <p className="text-sm text-muted-foreground mt-1">Track bills, predictions & budget</p>
      </div>

      {/* Bill As Of Now */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <IndianRupee className="w-5 h-5 text-energy-yellow" />
          <h3 className="text-sm font-semibold text-foreground">Bill As Of Now</h3>
        </div>
        <p className="text-3xl font-bold font-mono text-primary">₹{currentBill.toFixed(2)}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {currentMonthTotal.toFixed(4)} units · Slab {slab.slabNumber} (₹{slab.rate}/unit)
        </p>
      </div>

      {/* Expected Bill Modal Trigger */}
      <Dialog>
        <DialogTrigger asChild>
          <div className="glass-card p-5 animate-fade-in-up cursor-pointer hover:border-primary/50 transition-colors">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-energy-orange" />
              <h3 className="text-sm font-semibold text-foreground">Expected Bill (Month End)</h3>
            </div>
            <p className="text-3xl font-bold font-mono text-energy-orange">₹{predictedBill.toFixed(2)}</p>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Predicted Units</span>
                <span className="font-mono text-foreground">{predictedUnits.toFixed(2)} kWh</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Daily Average</span>
                <span className="font-mono text-foreground">{dailyAvg} kWh/day</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Days Remaining</span>
                <span className="font-mono text-foreground">{totalDays - daysPassed}</span>
              </div>
            </div>
            <p className="text-xs text-primary mt-3 font-medium text-center">Tap to view full Monthly Report & Breakdown</p>
          </div>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Monthly Energy Report</DialogTitle>
          </DialogHeader>

          <div id="printable-report" className="space-y-6 pt-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Predicted Total Bill</p>
              <p className="text-4xl font-bold text-foreground">₹{predictedBill.toFixed(2)}</p>
            </div>

            <div className="h-64 w-full print:hidden">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3 bg-secondary/50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold border-b pb-2">Smart Bill Breakdown</h4>
              {pieData.map((item) => (
                <div key={item.name} className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-mono">₹{item.value.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3 bg-secondary/50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold border-b pb-2">Report Summary</h4>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Units Consumed</span>
                <span className="font-mono">{predictedUnits.toFixed(2)} kWh</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">KSEB Slab Status</span>
                <span className="font-mono">Slab {getCurrentSlab(predictedUnits).slabNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Carbon Estimate</span>
                <span className="font-mono">{(predictedUnits * 0.82).toFixed(2)} kg CO₂</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-primary">Smart Suggestions</h4>
              <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1">
                {predictedUnits > 150 && <li>Consider running heavy appliances during off-peak hours to drop below the 150-unit slab.</li>}
                {expectedBreakdown.surcharge > 0 && <li>High base usage is adding fuel surcharges. Optimize AC usage.</li>}
                <li>Switch to LED bulbs throughout the house to save roughly 10-15% on energy charges.</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t print:hidden">
            <button onClick={handleDownload} className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-colors">
              <Download className="w-4 h-4" /> Download PDF
            </button>
            <button onClick={handleShare} className="flex-1 flex items-center justify-center gap-2 bg-card border hover:bg-secondary text-foreground py-2 rounded-lg text-sm font-medium transition-colors">
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Budget System */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <Target className="w-5 h-5 text-energy-teal" />
          <h3 className="text-sm font-semibold text-foreground">Monthly Budget</h3>
        </div>

        {activeBudget > 0 ? (
          <div className="space-y-4">
            {exceeded && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/30">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <span className="text-xs text-destructive font-medium">Budget exceeded!</span>
              </div>
            )}
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground">₹{currentBill.toFixed(2)} / ₹{activeBudget.toFixed(2)}</span>
                <span className="font-mono text-foreground">{budgetUsedPercent.toFixed(0)}%</span>
              </div>
              <Progress value={budgetUsedPercent} className="h-3" />
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Remaining</span>
              <span className="font-mono text-primary">₹{remaining.toFixed(2)}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground mb-3">No budget set. Set one below.</p>
        )}

        <div className="mt-4 flex gap-2">
          <input
            type="number"
            placeholder={activeBudget > 0 ? `Current: ₹${activeBudget}` : "Enter budget (₹)"}
            value={localBudget}
            onChange={(e) => setLocalBudget(e.target.value)}
            className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={handleSaveBudget}
            disabled={savingBudget}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {savingBudget ? "..." : "Set"}
          </button>
        </div>
      </div>
    </div>
  );
}
