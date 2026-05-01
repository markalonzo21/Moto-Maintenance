import { MaintenanceItem } from "@/types";

export const DEFAULT_MAINTENANCE_ITEMS: Omit<
  MaintenanceItem,
  "lastServiceKm" | "lastServiceDate"
>[] = [
  {
    id: "engine-oil",
    name: "Engine Oil",
    intervalType: "distance",
    intervalValue: 2000,
    unit: "km",
    enabled: true,
  },
  {
    id: "gear-oil",
    name: "Gear Oil",
    intervalType: "distance",
    intervalValue: 4000,
    unit: "km",
    enabled: true,
  },
  {
    id: "air-filter",
    name: "Air Filter",
    intervalType: "distance",
    intervalValue: 7000,
    unit: "km",
    enabled: true,
  },
  {
    id: "cvt-cleaning",
    name: "CVT Cleaning",
    intervalType: "distance",
    intervalValue: 7000,
    unit: "km",
    enabled: true,
  },
  {
    id: "fuel-filter",
    name: "Fuel Filter",
    intervalType: "distance",
    intervalValue: 15000,
    unit: "km",
    enabled: true,
  },
  {
    id: "brake-pad",
    name: "Brake Pad Check",
    intervalType: "condition",
    intervalValue: null,
    unit: null,
    enabled: true,
  },
  {
    id: "coolant",
    name: "Coolant Replacement",
    intervalType: "time",
    intervalValue: 2,
    unit: "years",
    enabled: true,
  },
  {
    id: "spark-plug",
    name: "Spark Plug",
    intervalType: "distance",
    intervalValue: 8000,
    unit: "km",
    enabled: true,
  },
  {
    id: "throttle-body",
    name: "Throttle Body Cleaning",
    intervalType: "distance",
    intervalValue: 15000,
    unit: "km",
    enabled: true,
  },
];

export function seedMaintenanceItems(currentOdometer: number): MaintenanceItem[] {
  return DEFAULT_MAINTENANCE_ITEMS.map((item) => ({
    ...item,
    lastServiceKm: item.intervalType === "distance" ? currentOdometer : null,
    lastServiceDate:
      item.intervalType === "time" || item.intervalType === "condition"
        ? new Date().toISOString()
        : null,
  }));
}
