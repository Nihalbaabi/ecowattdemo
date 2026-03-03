import { EnergyLog } from "./firebase";

export interface DeltaLog {
  timestamp: string;
  date: string;
  hour: number;
  deltaBedroom: number;
  deltaLivingRoom: number;
  deltaKitchen: number;
  deltaTotal: number;
  power: EnergyLog["power"];
}

export interface BucketData {
  label: string;
  bedroom: number;
  livingRoom: number;
  kitchen: number;
  total: number;
}

export interface HourlyPeak {
  hour: string;
  total: number;
  topRoom: string;
  topRoomValue: number;
}

/** Convert cumulative energy logs → delta energy array. Ignores negative/corrupt deltas. */
export function computeDeltas(logs: EnergyLog[]): DeltaLog[] {
  const deltas: DeltaLog[] = [];
  for (let i = 1; i < logs.length; i++) {
    const prev = logs[i - 1];
    const curr = logs[i];

    const db = curr.energy.bedroom - prev.energy.bedroom;
    const dl = curr.energy.livingRoom - prev.energy.livingRoom;
    const dk = curr.energy.kitchen - prev.energy.kitchen;

    // Skip negative or corrupted values (ESP32 restart)
    if (db < 0 || dl < 0 || dk < 0) continue;

    let date = "";
    let hour = 0;

    if (curr.timestamp.includes("_")) {
      const parts = curr.timestamp.split("_");
      date = parts[0] || "";
      const timePart = parts[1] || "00-00-00";
      hour = parseInt(timePart.split("-")[0] || "0", 10);
    } else {
      const parts = curr.timestamp.split(" ");
      date = parts[0] || "";
      const timePart = parts[1] || "00:00:00";
      hour = parseInt(timePart.split(":")[0] || "0", 10);
    }

    deltas.push({
      timestamp: curr.timestamp,
      date,
      hour,
      deltaBedroom: db,
      deltaLivingRoom: dl,
      deltaKitchen: dk,
      deltaTotal: db + dl + dk,
      power: curr.power,
    });
  }
  return deltas;
}

/** Filter deltas by timestamp range */
export function filterByDateRange(deltas: DeltaLog[], startDate: string, endDate: string): DeltaLog[] {
  return deltas.filter((d) => d.date >= startDate && d.date <= endDate);
}

/** Filter deltas for current month */
export function filterCurrentMonth(deltas: DeltaLog[]): DeltaLog[] {
  const now = new Date();
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return deltas.filter((d) => d.date.startsWith(prefix));
}

/** Live Hourly graph: 24 hourly buckets (12 AM to 11 PM) for the CURRENT day ONLY */
export function groupHourlyLive(deltas: DeltaLog[]): BucketData[] {
  const buckets: BucketData[] = Array.from({ length: 24 }, (_, i) => {
    // i represents the hour from 0 to 23
    const ampm = i >= 12 ? "PM" : "AM";
    const h12 = i === 0 ? 12 : i > 12 ? i - 12 : i;
    return { label: `${h12}${ampm}`, bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 };
  });

  // Get current date string in YYYY-MM-DD format based on local time
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  for (const d of deltas) {
    // Strictly filter for the current day
    if (d.date !== todayStr) continue;

    // The hour matches the bucket index (0 for 12 AM, 23 for 11 PM)
    if (d.hour >= 0 && d.hour < 24) {
      buckets[d.hour].bedroom += d.deltaBedroom;
      buckets[d.hour].livingRoom += d.deltaLivingRoom;
      buckets[d.hour].kitchen += d.deltaKitchen;
      buckets[d.hour].total += d.deltaTotal;
    }
  }

  return buckets;
}

/** Daily graph (Mon-Sun): Dynamic up to last 7 days filtering from March 1st */
export function groupDailyMonToSun(deltas: DeltaLog[]): BucketData[] {
  const START_DATE = "2026-03-01";
  const daysStr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // last 7 days cutoff
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffY = cutoff.getFullYear();
  const cutoffM = String(cutoff.getMonth() + 1).padStart(2, "0");
  const cutoffD = String(cutoff.getDate()).padStart(2, "0");
  const cutoffStr = `${cutoffY}-${cutoffM}-${cutoffD}`;

  const effectiveStart = START_DATE > cutoffStr ? START_DATE : cutoffStr;

  const dateMap = new Map<string, BucketData>();

  for (const d of deltas) {
    if (d.date < effectiveStart) continue;
    if (d.date > todayStr) continue;

    if (!dateMap.has(d.date)) {
      const [y, m, day] = d.date.split("-").map(Number);
      const dt = new Date(y, m - 1, day);
      dateMap.set(d.date, {
        label: daysStr[dt.getDay()],
        bedroom: 0,
        livingRoom: 0,
        kitchen: 0,
        total: 0
      });
    }

    const b = dateMap.get(d.date)!;
    b.bedroom += d.deltaBedroom;
    b.livingRoom += d.deltaLivingRoom;
    b.kitchen += d.deltaKitchen;
    b.total += d.deltaTotal;
  }

  const result: BucketData[] = [];

  const [sy, sm, sd] = effectiveStart.split("-").map(Number);
  const startDt = new Date(sy, sm - 1, sd);

  const [ey, em, ed] = todayStr.split("-").map(Number);
  const endDt = new Date(ey, em - 1, ed);

  for (let dt = new Date(startDt); dt <= endDt; dt.setDate(dt.getDate() + 1)) {
    const dStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;

    if (dateMap.has(dStr)) {
      result.push(dateMap.get(dStr)!);
    } else if (dStr === todayStr) {
      // Include today even if zero
      result.push({
        label: daysStr[dt.getDay()],
        bedroom: 0, livingRoom: 0, kitchen: 0, total: 0
      });
    }
  }

  return result;
}

/** Weekly graph (W1-W4): 4 week buckets for current month */
export function groupWeeklyW1ToW4(deltas: DeltaLog[]): BucketData[] {
  const monthDeltas = filterCurrentMonth(deltas);
  const buckets: BucketData[] = [
    { label: "Week 1", bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 },
    { label: "Week 2", bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 },
    { label: "Week 3", bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 },
    { label: "Week 4", bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 },
  ];

  for (const d of monthDeltas) {
    const day = parseInt(d.date.split("-")[2] || "1", 10);
    let idx: number;
    if (day <= 7) idx = 0;
    else if (day <= 14) idx = 1;
    else if (day <= 21) idx = 2;
    else idx = 3;

    buckets[idx].bedroom += d.deltaBedroom;
    buckets[idx].livingRoom += d.deltaLivingRoom;
    buckets[idx].kitchen += d.deltaKitchen;
    buckets[idx].total += d.deltaTotal;
  }

  return buckets;
}

/** Monthly graph (Jan-Dec): 12 month buckets for current year */
export function groupMonthlyJanToDec(deltas: DeltaLog[]): BucketData[] {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const buckets: BucketData[] = months.map((m) => ({ label: m, bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 }));

  const now = new Date();
  const currentYearStr = now.getFullYear().toString();

  for (const d of deltas) {
    if (!d.date.startsWith(currentYearStr)) continue;

    // date is "YYYY-MM-DD"
    const monthStr = d.date.split("-")[1];
    if (!monthStr) continue;

    const monthIndex = parseInt(monthStr, 10) - 1; // 0-based index
    if (monthIndex >= 0 && monthIndex < 12) {
      buckets[monthIndex].bedroom += d.deltaBedroom;
      buckets[monthIndex].livingRoom += d.deltaLivingRoom;
      buckets[monthIndex].kitchen += d.deltaKitchen;
      buckets[monthIndex].total += d.deltaTotal;
    }
  }

  return buckets;
}

/** Current month total delta energy */
export function getMonthTotalEnergy(deltas: DeltaLog[]): { bedroom: number; livingRoom: number; kitchen: number; total: number } {
  if (!deltas || deltas.length === 0) return { bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 };
  const monthDeltas = filterCurrentMonth(deltas);
  const result = { bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 };
  for (const d of monthDeltas) {
    result.bedroom += d.deltaBedroom;
    result.livingRoom += d.deltaLivingRoom;
    result.kitchen += d.deltaKitchen;
    result.total += d.deltaTotal;
  }
  return result;
}

/** Peak usage: find the hour with max delta energy this month, and top room */
export function findPeakUsage(deltas: DeltaLog[]): HourlyPeak | null {
  const monthDeltas = filterCurrentMonth(deltas);
  const hourMap = new Map<number, { bedroom: number; livingRoom: number; kitchen: number; total: number }>();

  for (const d of monthDeltas) {
    const existing = hourMap.get(d.hour) || { bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 };
    existing.bedroom += d.deltaBedroom;
    existing.livingRoom += d.deltaLivingRoom;
    existing.kitchen += d.deltaKitchen;
    existing.total += d.deltaTotal;
    hourMap.set(d.hour, existing);
  }

  let peak: HourlyPeak | null = null;
  let maxTotal = 0;

  for (const [hour, data] of hourMap) {
    if (data.total > maxTotal) {
      maxTotal = data.total;
      const rooms = [
        { name: "Bedroom", val: data.bedroom },
        { name: "Living Room", val: data.livingRoom },
        { name: "Kitchen", val: data.kitchen },
      ];
      rooms.sort((a, b) => b.val - a.val);
      const ampm = hour >= 12 ? "PM" : "AM";
      const h12 = hour % 12 || 12;
      peak = {
        hour: `${h12} ${ampm}`,
        total: Math.round(data.total * 10000) / 10000,
        topRoom: rooms[0].name,
        topRoomValue: Math.round(rooms[0].val * 10000) / 10000,
      };
    }
  }

  return peak;
}
