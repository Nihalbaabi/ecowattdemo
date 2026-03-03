const FIREBASE_URL = "https://smart-meter-1aff1-default-rtdb.firebaseio.com";

export interface EnergyLog {
  timestamp: string;
  power: {
    bedroom: number;
    livingRoom: number;
    kitchen: number;
    total: number;
  };
  energy: {
    bedroom: number;
    livingRoom: number;
    kitchen: number;
  };
}

export interface RoomNames {
  bedroom: string;
  livingRoom: string;
  kitchen: string;
}

export interface TariffSlabs {
  slab1: number;
  slab2: number;
  slab3: number;
  slab4: number;
  slab5: number;
  slab6: number;
  fixedCharge: number;
  dutyPercent: number;
  surcharge: number;
}

export interface FirebaseSettings {
  roomNames?: RoomNames;
  tariff?: TariffSlabs;
  budget?: number;
  unitTarget?: number;
}

export interface FirebaseNotification {
  type: "slab" | "budget" | "target" | "info";
  message: string;
  timestamp: string;
  readStatus: boolean;
}

export const DEFAULT_TARIFF: TariffSlabs = {
  slab1: 3.30,
  slab2: 4.20,
  slab3: 4.85,
  slab4: 6.50,
  slab5: 7.60,
  slab6: 8.70,
  fixedCharge: 25,
  dutyPercent: 15,
  surcharge: 0.10,
};

export const DEFAULT_ROOM_NAMES: RoomNames = {
  bedroom: "Bedroom",
  livingRoom: "Living Room",
  kitchen: "Kitchen",
};

export async function fetchLive(): Promise<EnergyLog | null> {
  try {
    const res = await fetch(`${FIREBASE_URL}/live.json`);
    if (!res.ok) throw new Error("Failed to fetch live data");
    const data = await res.json();
    return data || null;
  } catch (e) {
    console.error("Firebase fetch live error:", e);
    return null;
  }
}

export async function fetchLogs(): Promise<Record<string, EnergyLog>> {
  try {
    const res = await fetch(`${FIREBASE_URL}/logs.json?orderBy="$key"&limitToLast=500`);
    if (!res.ok) throw new Error("Failed to fetch logs");
    const data = await res.json();
    return data || {};
  } catch (e) {
    console.error("Firebase fetch logs error:", e);
    return {};
  }
}

export async function fetchSettings(): Promise<FirebaseSettings> {
  try {
    const res = await fetch(`${FIREBASE_URL}/settings.json`);
    if (!res.ok) throw new Error("Failed to fetch settings");
    const data = await res.json();
    return data || {};
  } catch {
    return {};
  }
}

export async function saveSettings(settings: Partial<FirebaseSettings>) {
  await fetch(`${FIREBASE_URL}/settings.json`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
}

export async function fetchNotifications(): Promise<Record<string, FirebaseNotification>> {
  try {
    const res = await fetch(`${FIREBASE_URL}/notifications.json?orderBy="$key"&limitToLast=100`);
    if (!res.ok) throw new Error("Failed to fetch notifications");
    const data = await res.json();
    return data || {};
  } catch {
    return {};
  }
}

export async function pushNotification(notification: FirebaseNotification) {
  await fetch(`${FIREBASE_URL}/notifications.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(notification),
  });
}

export function logsToArray(logs: Record<string, EnergyLog>): EnergyLog[] {
  return Object.entries(logs).map(([key, value]) => {
    // Parse key like "2026-03-02_20-10-01" to "2026-03-02 20:10:01"
    let timestamp = value.timestamp;
    if (!timestamp) {
      if (key.includes('_')) {
        const [datePart, timePart] = key.split('_');
        timestamp = `${datePart} ${timePart.replace(/-/g, ':')}`;
      } else {
        timestamp = key;
      }
    }
    return { ...value, timestamp };
  }).sort((a, b) =>
    new Date(a.timestamp.replace(' ', 'T')).getTime() - new Date(b.timestamp.replace(' ', 'T')).getTime()
  );
}
