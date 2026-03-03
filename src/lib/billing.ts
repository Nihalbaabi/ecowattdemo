import { TariffSlabs, DEFAULT_TARIFF } from "./firebase";

export function calculateSlabBill(units: number, tariff: TariffSlabs = DEFAULT_TARIFF): number {
  let bill = 0;
  let remaining = units;

  const slabs = [
    { limit: 50, rate: tariff.slab1 },
    { limit: 50, rate: tariff.slab2 },
    { limit: 50, rate: tariff.slab3 },
    { limit: 50, rate: tariff.slab4 },
    { limit: 50, rate: tariff.slab5 },
    { limit: Infinity, rate: tariff.slab6 },
  ];

  for (const slab of slabs) {
    if (remaining <= 0) break;
    const consumed = Math.min(remaining, slab.limit);
    bill += consumed * slab.rate;
    remaining -= consumed;
  }

  bill += tariff.fixedCharge;
  bill += bill * (tariff.dutyPercent / 100);
  bill += units * (tariff.surcharge || 0); // Surcharge is typically per unit in KSEB

  return Math.round(bill * 100) / 100;
}

export function getBillBreakdown(units: number, tariff: TariffSlabs = DEFAULT_TARIFF) {
  let energyCharges = 0;
  let remaining = units;
  const slabs = [
    { limit: 50, rate: tariff.slab1 },
    { limit: 50, rate: tariff.slab2 },
    { limit: 50, rate: tariff.slab3 },
    { limit: 50, rate: tariff.slab4 },
    { limit: 50, rate: tariff.slab5 },
    { limit: Infinity, rate: tariff.slab6 },
  ];
  for (const slab of slabs) {
    if (remaining <= 0) break;
    const consumed = Math.min(remaining, slab.limit);
    energyCharges += consumed * slab.rate;
    remaining -= consumed;
  }
  const fixedCharges = tariff.fixedCharge;
  const duty = (energyCharges + fixedCharges) * (tariff.dutyPercent / 100);
  const surcharge = units * (tariff.surcharge || 0);
  const total = energyCharges + fixedCharges + duty + surcharge;

  return {
    energyCharges: Math.round(energyCharges * 100) / 100,
    fixedCharges: Math.round(fixedCharges * 100) / 100,
    duty: Math.round(duty * 100) / 100,
    surcharge: Math.round(surcharge * 100) / 100,
    total: Math.round(total * 100) / 100
  };
}

export function predictMonthlyBill(
  currentUnits: number,
  daysPassed: number,
  totalDaysInMonth: number,
  tariff?: TariffSlabs
): { predictedUnits: number; predictedBill: number; dailyAvg: number } {
  const dailyAvg = daysPassed > 0 ? currentUnits / daysPassed : 0;
  const predictedUnits = Math.round(dailyAvg * totalDaysInMonth * 100) / 100;
  const predictedBill = calculateSlabBill(predictedUnits, tariff);
  return { predictedUnits, predictedBill, dailyAvg: Math.round(dailyAvg * 100) / 100 };
}

export function getCurrentSlab(units: number): { slabNumber: number; rate: number } {
  if (units <= 50) return { slabNumber: 1, rate: 3.30 };
  if (units <= 100) return { slabNumber: 2, rate: 4.20 };
  if (units <= 150) return { slabNumber: 3, rate: 4.85 };
  if (units <= 200) return { slabNumber: 4, rate: 6.50 };
  if (units <= 250) return { slabNumber: 5, rate: 7.60 };
  return { slabNumber: 6, rate: 8.70 };
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}
