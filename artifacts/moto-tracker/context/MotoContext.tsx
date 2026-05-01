import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { seedMaintenanceItems } from "@/constants/maintenanceSeed";
import {
  FuelLog,
  MaintenanceItem,
  MaintenanceLog,
  Motorcycle,
} from "@/types";

const STORAGE_KEYS = {
  MOTORCYCLE: "@moto:motorcycle",
  MAINTENANCE_ITEMS: "@moto:maintenance_items",
  MAINTENANCE_LOGS: "@moto:maintenance_logs",
  FUEL_LOGS: "@moto:fuel_logs",
};

function genId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

interface MotoContextType {
  motorcycle: Motorcycle | null;
  maintenanceItems: MaintenanceItem[];
  maintenanceLogs: MaintenanceLog[];
  fuelLogs: FuelLog[];
  isLoading: boolean;

  createMotorcycle: (data: Omit<Motorcycle, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateMotorcycle: (data: Partial<Motorcycle>) => Promise<void>;

  updateMaintenanceItem: (id: string, data: Partial<MaintenanceItem>) => Promise<void>;

  addMaintenanceLog: (log: Omit<MaintenanceLog, "id" | "createdAt">) => Promise<void>;
  deleteMaintenanceLog: (id: string) => Promise<void>;

  addFuelLog: (log: Omit<FuelLog, "id" | "createdAt">) => Promise<void>;
  updateFuelLog: (id: string, data: Partial<FuelLog>) => Promise<void>;
  deleteFuelLog: (id: string) => Promise<void>;
}

const MotoContext = createContext<MotoContextType | null>(null);

export function MotoProvider({ children }: { children: React.ReactNode }) {
  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [motoRaw, itemsRaw, logsRaw, fuelRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.MOTORCYCLE),
        AsyncStorage.getItem(STORAGE_KEYS.MAINTENANCE_ITEMS),
        AsyncStorage.getItem(STORAGE_KEYS.MAINTENANCE_LOGS),
        AsyncStorage.getItem(STORAGE_KEYS.FUEL_LOGS),
      ]);

      if (motoRaw) setMotorcycle(JSON.parse(motoRaw));
      if (itemsRaw) setMaintenanceItems(JSON.parse(itemsRaw));
      if (logsRaw) setMaintenanceLogs(JSON.parse(logsRaw));
      if (fuelRaw) setFuelLogs(JSON.parse(fuelRaw));
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const createMotorcycle = useCallback(
    async (data: Omit<Motorcycle, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      const moto: Motorcycle = { ...data, id: genId(), createdAt: now, updatedAt: now };
      const seeded = seedMaintenanceItems(data.odometer);

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.MOTORCYCLE, JSON.stringify(moto)),
        AsyncStorage.setItem(STORAGE_KEYS.MAINTENANCE_ITEMS, JSON.stringify(seeded)),
      ]);

      setMotorcycle(moto);
      setMaintenanceItems(seeded);
    },
    []
  );

  const updateMotorcycle = useCallback(
    async (data: Partial<Motorcycle>) => {
      setMotorcycle((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, ...data, updatedAt: new Date().toISOString() };
        AsyncStorage.setItem(STORAGE_KEYS.MOTORCYCLE, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const updateMaintenanceItem = useCallback(
    async (id: string, data: Partial<MaintenanceItem>) => {
      setMaintenanceItems((prev) => {
        const updated = prev.map((item) =>
          item.id === id ? { ...item, ...data } : item
        );
        AsyncStorage.setItem(STORAGE_KEYS.MAINTENANCE_ITEMS, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const addMaintenanceLog = useCallback(
    async (log: Omit<MaintenanceLog, "id" | "createdAt">) => {
      const now = new Date().toISOString();
      const newLog: MaintenanceLog = { ...log, id: genId(), createdAt: now };

      setMaintenanceLogs((prev) => {
        const updated = [newLog, ...prev];
        AsyncStorage.setItem(STORAGE_KEYS.MAINTENANCE_LOGS, JSON.stringify(updated));
        return updated;
      });

      await updateMaintenanceItem(log.maintenanceItemId, {
        lastServiceKm: log.odometer,
        lastServiceDate: log.date,
      });
    },
    [updateMaintenanceItem]
  );

  const deleteMaintenanceLog = useCallback(async (id: string) => {
    setMaintenanceLogs((prev) => {
      const updated = prev.filter((l) => l.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.MAINTENANCE_LOGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addFuelLog = useCallback(
    async (log: Omit<FuelLog, "id" | "createdAt">) => {
      const now = new Date().toISOString();
      const newLog: FuelLog = { ...log, id: genId(), createdAt: now };

      setFuelLogs((prev) => {
        const updated = [newLog, ...prev].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        AsyncStorage.setItem(STORAGE_KEYS.FUEL_LOGS, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const updateFuelLog = useCallback(
    async (id: string, data: Partial<FuelLog>) => {
      setFuelLogs((prev) => {
        const updated = prev.map((l) => (l.id === id ? { ...l, ...data } : l));
        AsyncStorage.setItem(STORAGE_KEYS.FUEL_LOGS, JSON.stringify(updated));
        return updated;
      });
    },
    []
  );

  const deleteFuelLog = useCallback(async (id: string) => {
    setFuelLogs((prev) => {
      const updated = prev.filter((l) => l.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.FUEL_LOGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <MotoContext.Provider
      value={{
        motorcycle,
        maintenanceItems,
        maintenanceLogs,
        fuelLogs,
        isLoading,
        createMotorcycle,
        updateMotorcycle,
        updateMaintenanceItem,
        addMaintenanceLog,
        deleteMaintenanceLog,
        addFuelLog,
        updateFuelLog,
        deleteFuelLog,
      }}
    >
      {children}
    </MotoContext.Provider>
  );
}

export function useMoto(): MotoContextType {
  const ctx = useContext(MotoContext);
  if (!ctx) throw new Error("useMoto must be used within MotoProvider");
  return ctx;
}
