import { useState, useEffect, useCallback, useMemo } from "react";
import { fetchLive, fetchLogs, fetchSettings, fetchNotifications, pushNotification, logsToArray, EnergyLog, RoomNames, TariffSlabs, DEFAULT_ROOM_NAMES, DEFAULT_TARIFF, FirebaseSettings, FirebaseNotification } from "@/lib/firebase";
import { computeDeltas, groupHourlyLive, groupDailyMonToSun, groupWeeklyW1ToW4, groupMonthlyJanToDec, getMonthTotalEnergy, findPeakUsage, DeltaLog, BucketData, HourlyPeak } from "@/lib/analytics";
import { calculateSlabBill, getCurrentSlab } from "@/lib/billing";
import { getJanFebMockDeltas } from "@/lib/mockData";

export function useEnergyData() {
  const [logs, setLogs] = useState<EnergyLog[]>([]);
  const [deltas, setDeltas] = useState<DeltaLog[]>([]);
  const [roomNames, setRoomNames] = useState<RoomNames>(DEFAULT_ROOM_NAMES);
  const [tariff, setTariff] = useState<TariffSlabs>(DEFAULT_TARIFF);
  const [budget, setBudget] = useState<number>(0);
  const [unitTarget, setUnitTarget] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [lastPower, setLastPower] = useState({ bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 });
  const [notifications, setNotifications] = useState<FirebaseNotification[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [rawLive, rawLogs, settings, rawNotifs] = await Promise.all([
        fetchLive(),
        fetchLogs(),
        fetchSettings(),
        fetchNotifications()
      ]);
      const sorted = logsToArray(rawLogs);
      setLogs(sorted);
      const computedDeltas = computeDeltas(sorted);
      const mockDeltas = getJanFebMockDeltas();
      setDeltas([...mockDeltas, ...computedDeltas]);

      const notifsArr = Object.values(rawNotifs);
      setNotifications(notifsArr);

      if (settings.roomNames) setRoomNames(settings.roomNames);
      if (settings.tariff) setTariff(settings.tariff);
      if (settings.budget != null) setBudget(settings.budget);
      if (settings.unitTarget != null) setUnitTarget(settings.unitTarget);

      // Extract real-time power from live object
      if (rawLive && rawLive.power) {
        setLastPower(rawLive.power);
      } else if (sorted.length > 0) {
        // Fallback to latest log if live is somehow missing
        setLastPower(sorted[sorted.length - 1].power);
      }

      // Check Alerts
      const monthTotal = getMonthTotalEnergy(computedDeltas).total;
      const currentMonthStr = new Date().toISOString().substring(0, 7); // "YYYY-MM"
      const currentMonthNotifs = notifsArr.filter(n => n.timestamp.startsWith(currentMonthStr));

      // Budget check
      const currentBill = calculateSlabBill(monthTotal, settings.tariff || DEFAULT_TARIFF);
      if (settings.budget && currentBill >= settings.budget) {
        if (!currentMonthNotifs.some(n => n.type === "budget")) {
          await pushNotification({
            type: "budget",
            message: `Budget exceeded! Current bill is ₹${currentBill.toFixed(2)}`,
            timestamp: new Date().toISOString(),
            readStatus: false,
          });
        }
      }

      // Slab check
      const thresholds = [50, 100, 150, 200, 250];
      for (const t of thresholds) {
        if (monthTotal >= t) {
          if (!currentMonthNotifs.some(n => n.type === "slab" && n.message.includes(`${t} units`))) {
            const slab = getCurrentSlab(t + 1);
            await pushNotification({
              type: "slab",
              message: `Slab crossed! You passed ${t} units. Current rate is ₹${slab.rate}/unit.`,
              timestamp: new Date().toISOString(),
              readStatus: false,
            });
          }
        }
      }

    } catch (e) {
      console.error("Error loading data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const hourlyLive = useMemo(() => groupHourlyLive(deltas), [deltas]);
  const daily = useMemo(() => groupDailyMonToSun(deltas), [deltas]);
  const weekly = useMemo(() => groupWeeklyW1ToW4(deltas), [deltas]);
  const monthly = useMemo(() => groupMonthlyJanToDec(deltas), [deltas]);
  const monthEnergy = useMemo(() => getMonthTotalEnergy(deltas) || { bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 }, [deltas]);
  const peak = useMemo(() => findPeakUsage(deltas), [deltas]);

  return {
    logs, deltas, hourlyLive, daily, weekly, monthly, peak, monthEnergy,
    roomNames, tariff, loading, lastPower: lastPower || { bedroom: 0, livingRoom: 0, kitchen: 0, total: 0 }, budget, unitTarget, notifications,
    reload: loadData,
  };
}
