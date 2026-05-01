import { MaintenanceItem, MaintenanceLog, MaintenanceStatus, MaintenanceStatusInfo } from "@/types";

export function evaluateMaintenanceStatus(
  item: MaintenanceItem,
  currentOdometer: number,
  logs: MaintenanceLog[]
): MaintenanceStatusInfo {
  const itemLogs = logs
    .filter((l) => l.maintenanceItemId === item.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const lastLog = itemLogs[0] ?? null;

  const lastServiceKm =
    lastLog?.odometer ?? item.lastServiceKm ?? currentOdometer;
  const lastServiceDate =
    lastLog?.date ?? item.lastServiceDate ?? new Date().toISOString();

  if (item.intervalType === "condition") {
    return {
      item,
      status: "OK",
      lastLog,
      progressPercent: 0,
      dueIn: "Check condition",
    };
  }

  if (item.intervalType === "distance" && item.intervalValue) {
    const kmSince = currentOdometer - lastServiceKm;
    const progress = Math.min(kmSince / item.intervalValue, 1);
    const remaining = item.intervalValue - kmSince;

    let status: MaintenanceStatus;
    if (kmSince >= item.intervalValue) {
      status = "OVERDUE";
    } else if (progress >= 0.8) {
      status = "DUE_SOON";
    } else {
      status = "OK";
    }

    const dueIn =
      remaining > 0
        ? `${remaining.toLocaleString()} km remaining`
        : `${Math.abs(remaining).toLocaleString()} km overdue`;

    return {
      item,
      status,
      lastLog,
      progressPercent: progress * 100,
      dueIn,
    };
  }

  if (item.intervalType === "time" && item.intervalValue) {
    const lastDate = new Date(lastServiceDate);
    const now = new Date();
    const msPerYear = 365.25 * 24 * 60 * 60 * 1000;
    const yearsSince = (now.getTime() - lastDate.getTime()) / msPerYear;
    const progress = Math.min(yearsSince / item.intervalValue, 1);
    const yearsRemaining = item.intervalValue - yearsSince;

    let status: MaintenanceStatus;
    if (yearsSince >= item.intervalValue) {
      status = "OVERDUE";
    } else if (progress >= 0.8) {
      status = "DUE_SOON";
    } else {
      status = "OK";
    }

    const dueIn =
      yearsRemaining > 0
        ? `${(yearsRemaining * 12).toFixed(0)} months remaining`
        : `${(Math.abs(yearsRemaining) * 12).toFixed(0)} months overdue`;

    return {
      item,
      status,
      lastLog,
      progressPercent: progress * 100,
      dueIn,
    };
  }

  return {
    item,
    status: "OK",
    lastLog,
    progressPercent: 0,
    dueIn: "—",
  };
}

export function getStatusColor(
  status: MaintenanceStatus,
  colors: Record<string, string>
): string {
  switch (status) {
    case "OVERDUE":
      return colors.statusOverdue;
    case "DUE_SOON":
      return colors.statusSoon;
    default:
      return colors.statusOk;
  }
}
