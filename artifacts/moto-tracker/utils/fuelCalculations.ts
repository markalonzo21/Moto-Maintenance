import { FuelLog, FuelConsumptionEntry, FuelAnalytics } from "@/types";

export function calculateFuelConsumption(logs: FuelLog[]): FuelConsumptionEntry[] {
  const sorted = [...logs].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const entries: FuelConsumptionEntry[] = [];
  let lastFullTankIndex = -1;

  for (let i = 0; i < sorted.length; i++) {
    const log = sorted[i];

    if (log.isFullTank) {
      if (lastFullTankIndex >= 0) {
        const prevLog = sorted[lastFullTankIndex];
        const kmDriven = log.odometer - prevLog.odometer;

        let fuelUsed = 0;
        for (let j = lastFullTankIndex + 1; j <= i; j++) {
          fuelUsed += sorted[j].fuelAmount;
        }

        if (kmDriven > 0 && fuelUsed > 0) {
          const consumption = (fuelUsed / kmDriven) * 100;
          entries.push({
            logId: log.id,
            date: log.date,
            kmDriven,
            fuelUsed,
            consumption,
            cost: sorted.slice(lastFullTankIndex + 1, i + 1).reduce(
              (sum, l) => sum + l.totalCost,
              0
            ),
          });
        }
      }
      lastFullTankIndex = i;
    }
  }

  return entries;
}

export function getFuelAnalytics(logs: FuelLog[]): FuelAnalytics {
  const entries = calculateFuelConsumption(logs);

  const totalFuelCost = logs.reduce((sum, l) => sum + l.totalCost, 0);

  const monthlyMap = new Map<string, number>();
  for (const log of logs) {
    const d = new Date(log.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + log.totalCost);
  }

  const monthlyFuelCosts = Array.from(monthlyMap.entries())
    .map(([month, cost]) => ({ month, cost }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  if (entries.length === 0) {
    return {
      averageConsumption: null,
      bestConsumption: null,
      worstConsumption: null,
      totalFuelCost,
      monthlyFuelCosts,
      recentEntries: [],
    };
  }

  const avgConsumption =
    entries.reduce((sum, e) => sum + e.consumption, 0) / entries.length;

  const best = entries.reduce((min, e) =>
    e.consumption < min.consumption ? e : min
  );
  const worst = entries.reduce((max, e) =>
    e.consumption > max.consumption ? e : max
  );

  return {
    averageConsumption: avgConsumption,
    bestConsumption: best,
    worstConsumption: worst,
    totalFuelCost,
    monthlyFuelCosts,
    recentEntries: [...entries].reverse().slice(0, 10),
  };
}

export function formatConsumption(
  value: number,
  unit: "L/100km" | "km/L" = "L/100km"
): string {
  if (unit === "L/100km") {
    return `${value.toFixed(2)} L/100km`;
  }
  return `${(100 / value).toFixed(2)} km/L`;
}

export function isAbnormalConsumption(
  current: number,
  average: number
): boolean {
  return Math.abs(current - average) / average > 0.2;
}
