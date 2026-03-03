import { useState, useEffect } from "react";
import { Save, Home, IndianRupee, Info, Wifi, Target, Moon, Sun } from "lucide-react";
import { fetchSettings, saveSettings, RoomNames, TariffSlabs, DEFAULT_ROOM_NAMES, DEFAULT_TARIFF } from "@/lib/firebase";
import { useTheme } from "@/components/theme-provider";

export default function SettingsPage() {
  const [rooms, setRooms] = useState<RoomNames>(DEFAULT_ROOM_NAMES);
  const [tariff, setTariff] = useState<TariffSlabs>(DEFAULT_TARIFF);
  const [budget, setBudget] = useState<number>(0);
  const [unitTarget, setUnitTarget] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [online, setOnline] = useState(true);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    fetchSettings().then((s) => {
      if (s.roomNames) setRooms(s.roomNames);
      if (s.tariff) setTariff(s.tariff);
      if (s.budget != null) setBudget(s.budget);
      if (s.unitTarget != null) setUnitTarget(s.unitTarget);
      setOnline(true);
    }).catch(() => setOnline(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await saveSettings({ roomNames: rooms, tariff, budget, unitTarget });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Configure your EcoWatt dashboard</p>
      </div>

      {/* Device Status */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <Wifi className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Device Status</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${online ? "bg-primary pulse-dot" : "bg-destructive"}`} />
          <span className="text-sm text-foreground">{online ? "ESP32 Online" : "ESP32 Offline"}</span>
        </div>
      </div>

      {/* Theme */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          {theme === "dark" ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
          <h3 className="text-sm font-semibold text-foreground">Appearance</h3>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setTheme("light")}
            className={`flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-colors ${theme === "light" ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:bg-secondary"
              }`}
          >
            Light Mode
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={`flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-colors ${theme === "dark" ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:bg-secondary"
              }`}
          >
            Dark Mode
          </button>
        </div>
      </div>

      {/* Budget & Target */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-energy-blue" />
          <h3 className="text-sm font-semibold text-foreground">Budget & Target</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">Monthly Budget (₹)</label>
            <input
              type="number"
              value={budget || ""}
              onChange={(e) => setBudget(parseFloat(e.target.value) || 0)}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono mt-1 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Unit Target (kWh)</label>
            <input
              type="number"
              value={unitTarget || ""}
              onChange={(e) => setUnitTarget(parseFloat(e.target.value) || 0)}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono mt-1 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Room Names */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <Home className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Room Names</h3>
        </div>
        <div className="space-y-3">
          {(["bedroom", "livingRoom", "kitchen"] as const).map((key) => (
            <div key={key} className="flex items-center gap-3">
              <label className="text-sm text-muted-foreground w-28 capitalize">{key.replace(/([A-Z])/g, " $1")}</label>
              <input
                type="text"
                value={rooms[key]}
                onChange={(e) => setRooms({ ...rooms, [key]: e.target.value })}
                className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tariff Rates */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <IndianRupee className="w-5 h-5 text-energy-yellow" />
          <h3 className="text-sm font-semibold text-foreground">KSEB Tariff Rates</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: "slab1" as const, label: "0-50 units" },
            { key: "slab2" as const, label: "51-100 units" },
            { key: "slab3" as const, label: "101-150 units" },
            { key: "slab4" as const, label: "151-200 units" },
            { key: "slab5" as const, label: "201-250 units" },
            { key: "slab6" as const, label: ">250 units" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-xs text-muted-foreground">{label}</label>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-muted-foreground">₹</span>
                <input
                  type="number"
                  step="0.01"
                  value={tariff[key]}
                  onChange={(e) => setTariff({ ...tariff, [key]: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
          ))}
          <div>
            <label className="text-xs text-muted-foreground">Fixed Charge</label>
            <input
              type="number"
              step="1"
              value={tariff.fixedCharge}
              onChange={(e) => setTariff({ ...tariff, fixedCharge: parseFloat(e.target.value) || 0 })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono mt-1 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Duty %</label>
            <input
              type="number"
              step="1"
              value={tariff.dutyPercent}
              onChange={(e) => setTariff({ ...tariff, dutyPercent: parseFloat(e.target.value) || 0 })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono mt-1 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Surcharge (₹/unit)</label>
            <input
              type="number"
              step="0.01"
              value={tariff.surcharge || 0}
              onChange={(e) => setTariff({ ...tariff, surcharge: parseFloat(e.target.value) || 0 })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground font-mono mt-1 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* KSEB Info */}
      <div className="glass-card p-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-5 h-5 text-energy-teal" />
          <h3 className="text-sm font-semibold text-foreground">KSEB Slab System</h3>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Kerala State Electricity Board (KSEB) uses a progressive slab system. You pay different rates for each block of units consumed.
          The first 50 units are charged at the lowest rate, and subsequent blocks are charged at increasing rates.
          A fixed charge and 15% electricity duty are added to the total.
        </p>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        <Save className="w-4 h-4" />
        {saving ? "Saving..." : saved ? "Saved ✓" : "Save Settings"}
      </button>
    </div>
  );
}
