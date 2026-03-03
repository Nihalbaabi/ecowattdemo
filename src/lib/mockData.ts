import { DeltaLog } from "@/lib/analytics";

/**
 * Generate mock data for January and February 2026.
 * We pre-compute DeltaLogs so they seamlessly merge with real data.
 */
export function getJanFebMockDeltas(): DeltaLog[] {
    const mockDeltas: DeltaLog[] = [];

    const year = 2026;
    const months = [1, 2]; // Jan, Feb

    // Deterministic random to ensure consistency
    let seed = 123456789;
    const random = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };

    months.forEach((month) => {
        const daysInMonth = month === 2 ? 28 : 31;
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            // Distribute a realistic daily total (~5 to 10 units) across hours
            const dailyTotalTarget = 5 + random() * 5;

            // Let's create realistic hourly distribution
            for (let hour = 0; hour < 24; hour++) {
                let hourFactor = 0.5; // Base load (night)

                if (hour >= 6 && hour <= 9) hourFactor = 1.5; // Morning peak
                if (hour >= 18 && hour <= 22) hourFactor = 2.5; // Evening peak

                // Minor variation
                hourFactor *= (0.8 + random() * 0.4);

                // Calculate delta for this hour
                const deltaTotal = (dailyTotalTarget / 24) * hourFactor;

                // Split among rooms (Realistic: LivingRoom > Bedroom > Kitchen usually)
                const livingRoomP = 0.45 + random() * 0.1;
                const bedroomP = 0.35 + random() * 0.1;
                const kitchenP = 1.0 - livingRoomP - bedroomP;

                const deltaLivingRoom = deltaTotal * livingRoomP;
                const deltaBedroom = deltaTotal * bedroomP;
                const deltaKitchen = deltaTotal * kitchenP;

                // Dummy power snapshot for the hour based on the delta 
                // (1 hour * x units = x kW = 1000 * x Watts)
                const wattsTot = deltaTotal * 1000;

                const timestamp = `${dateStr} ${String(hour).padStart(2, "0")}:30:00`;

                mockDeltas.push({
                    timestamp,
                    date: dateStr,
                    hour: hour,
                    deltaBedroom,
                    deltaLivingRoom,
                    deltaKitchen,
                    deltaTotal,
                    power: {
                        bedroom: wattsTot * bedroomP,
                        livingRoom: wattsTot * livingRoomP,
                        kitchen: wattsTot * kitchenP,
                        total: wattsTot
                    }
                });
            }
        }
    });

    return mockDeltas;
}
