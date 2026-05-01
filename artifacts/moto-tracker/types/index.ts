export interface Motorcycle {
  id: string;
  brand: string;
  model: string;
  year: number;
  odometer: number;
  createdAt: string;
  updatedAt: string;
}

export type IntervalType = "distance" | "time" | "condition";
export type IntervalUnit = "km" | "years" | null;
export type MaintenanceStatus = "OK" | "DUE_SOON" | "OVERDUE";

export interface MaintenanceItem {
  id: string;
  name: string;
  intervalType: IntervalType;
  intervalValue: number | null;
  unit: IntervalUnit;
  enabled: boolean;
  lastServiceKm: number | null;
  lastServiceDate: string | null;
}

export interface MaintenanceLog {
  id: string;
  maintenanceItemId: string;
  date: string;
  odometer: number;
  notes: string;
  cost: number;
  isDiy: boolean;
  createdAt: string;
}

export interface FuelLog {
  id: string;
  date: string;
  odometer: number;
  fuelAmount: number;
  totalCost: number;
  isFullTank: boolean;
  station: string;
  notes: string;
  createdAt: string;
}

export interface OCRResult {
  date: string | null;
  fuelAmount: number | null;
  totalCost: number | null;
  pricePerLiter: number | null;
  station: string | null;
  confidence: {
    date: number;
    fuelAmount: number;
    totalCost: number;
    pricePerLiter: number;
    station: number;
  };
}

export interface FuelConsumptionEntry {
  logId: string;
  date: string;
  kmDriven: number;
  fuelUsed: number;
  consumption: number;
  cost: number;
}

export interface FuelAnalytics {
  averageConsumption: number | null;
  bestConsumption: FuelConsumptionEntry | null;
  worstConsumption: FuelConsumptionEntry | null;
  totalFuelCost: number;
  monthlyFuelCosts: { month: string; cost: number }[];
  recentEntries: FuelConsumptionEntry[];
}

export interface MaintenanceStatusInfo {
  item: MaintenanceItem;
  status: MaintenanceStatus;
  lastLog: MaintenanceLog | null;
  progressPercent: number;
  dueIn: string;
}
