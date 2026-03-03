import { IndianRupee } from "lucide-react";
import { calculateSlabBill, getCurrentSlab } from "@/lib/billing";
import { TariffSlabs, DEFAULT_TARIFF } from "@/lib/firebase";

interface BillCardProps {
  currentUnits: number;
  tariff?: TariffSlabs;
  compact?: boolean;
}

export default function BillCard({ currentUnits, tariff = DEFAULT_TARIFF, compact = false }: BillCardProps) {
  const currentBill = calculateSlabBill(currentUnits, tariff);
  const slab = getCurrentSlab(currentUnits);

  if (compact) {
    return (
      <div>
        <p className="text-2xl font-bold font-mono text-primary">₹{currentBill.toFixed(2)}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {currentUnits.toFixed(2)} units · Slab {slab.slabNumber} (₹{slab.rate}/unit)
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-5 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-4">
        <IndianRupee className="w-5 h-5 text-energy-yellow" />
        <h3 className="text-sm font-semibold text-foreground">Bill As Of Now</h3>
      </div>
      <p className="text-3xl font-bold font-mono text-primary">₹{currentBill.toFixed(2)}</p>
      <p className="text-xs text-muted-foreground mt-1">
        {currentUnits.toFixed(2)} units · Slab {slab.slabNumber} (₹{slab.rate}/unit)
      </p>
    </div>
  );
}
