import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { ProgressBar } from "@/components/ProgressBar";
import { SectionHeader } from "@/components/SectionHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useMoto } from "@/context/MotoContext";
import { useColors } from "@/hooks/useColors";
import { MaintenanceStatusInfo } from "@/types";
import { evaluateMaintenanceStatus, getStatusColor } from "@/utils/maintenanceStatus";
import { getFuelAnalytics } from "@/utils/fuelCalculations";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { motorcycle, maintenanceItems, maintenanceLogs, fuelLogs, isLoading } = useMoto();

  const statuses = useMemo<MaintenanceStatusInfo[]>(() => {
    if (!motorcycle) return [];
    return maintenanceItems
      .filter((i) => i.enabled)
      .map((item) =>
        evaluateMaintenanceStatus(item, motorcycle.odometer, maintenanceLogs)
      )
      .sort((a, b) => {
        const order = { OVERDUE: 0, DUE_SOON: 1, OK: 2 };
        return order[a.status] - order[b.status];
      });
  }, [motorcycle, maintenanceItems, maintenanceLogs]);

  const analytics = useMemo(() => getFuelAnalytics(fuelLogs), [fuelLogs]);

  const overdue = statuses.filter((s) => s.status === "OVERDUE");
  const dueSoon = statuses.filter((s) => s.status === "DUE_SOON");

  if (isLoading) return null;

  if (!motorcycle) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="tool"
          title="No Motorcycle Yet"
          description="Add your motorcycle to start tracking maintenance and fuel."
          actionLabel="Add Motorcycle"
          onAction={() => router.push("/setup")}
        />
      </View>
    );
  }

  const topPad = Platform.OS === "web" ? insets.top + 67 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad, paddingBottom: insets.bottom + 34 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.bikeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.bikeRow}>
          <View>
            <Text style={[styles.bikeModel, { color: colors.foreground }]}>
              {motorcycle.year} {motorcycle.brand} {motorcycle.model}
            </Text>
            <Text style={[styles.bikeOdo, { color: colors.mutedForeground }]}>
              {motorcycle.odometer.toLocaleString()} km
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.odometerBtn, { borderColor: colors.border }]}
            onPress={() => router.push("/odometer")}
            activeOpacity={0.7}
          >
            <Feather name="activity" size={14} color={colors.mutedForeground} />
            <Text style={[styles.odometerBtnText, { color: colors.mutedForeground }]}>
              Update
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: overdue.length > 0 ? colors.statusOverdue : colors.foreground }]}>
              {overdue.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Overdue</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: dueSoon.length > 0 ? colors.statusSoon : colors.foreground }]}>
              {dueSoon.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Due Soon</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {analytics.averageConsumption
                ? `${analytics.averageConsumption.toFixed(1)}`
                : "—"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>L/100km</Text>
          </View>
        </View>
      </View>

      {(overdue.length > 0 || dueSoon.length > 0) && (
        <View style={styles.section}>
          <SectionHeader
            title="Needs Attention"
            action="View All"
            onAction={() => router.push("/(tabs)/maintenance")}
          />
          {[...overdue, ...dueSoon].slice(0, 3).map((s) => (
            <TouchableOpacity
              key={s.item.id}
              style={[styles.alertCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(`/maintenance/${s.item.id}`)}
              activeOpacity={0.7}
            >
              <View style={styles.alertContent}>
                <Text style={[styles.alertName, { color: colors.foreground }]}>{s.item.name}</Text>
                <Text style={[styles.alertDue, { color: getStatusColor(s.status, colors) }]}>
                  {s.dueIn}
                </Text>
                <ProgressBar
                  progress={s.progressPercent}
                  color={getStatusColor(s.status, colors)}
                  height={3}
                />
              </View>
              <StatusBadge status={s.status} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <SectionHeader
          title="Fuel"
          action="Add"
          onAction={() => router.push("/log-fuel")}
        />
        {fuelLogs.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No fuel logs yet. Tap Add to start tracking.
            </Text>
          </View>
        ) : (
          <>
            {analytics.averageConsumption && (
              <View style={[styles.fuelStat, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.fuelAvg, { color: colors.foreground }]}>
                  {analytics.averageConsumption.toFixed(2)} L/100km
                </Text>
                <Text style={[styles.fuelLabel, { color: colors.mutedForeground }]}>
                  Average consumption
                </Text>
              </View>
            )}
            {fuelLogs.slice(0, 2).map((log) => (
              <View
                key={log.id}
                style={[styles.fuelRow, { borderBottomColor: colors.border }]}
              >
                <View>
                  <Text style={[styles.fuelDate, { color: colors.foreground }]}>
                    {new Date(log.date).toLocaleDateString()}
                  </Text>
                  <Text style={[styles.fuelDetail, { color: colors.mutedForeground }]}>
                    {log.fuelAmount.toFixed(2)} L · {log.odometer.toLocaleString()} km
                    {log.station ? ` · ${log.station}` : ""}
                  </Text>
                </View>
                <Text style={[styles.fuelCost, { color: colors.foreground }]}>
                  {log.totalCost.toLocaleString()}
                </Text>
              </View>
            ))}
            <TouchableOpacity onPress={() => router.push("/(tabs)/fuel")}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>
                View all fuel logs →
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16 },
  bikeCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  bikeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  bikeModel: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  bikeOdo: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  odometerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  odometerBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: { alignItems: "center" },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statDivider: { width: 1, height: 32 },
  section: { gap: 8 },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  alertContent: { flex: 1, gap: 6 },
  alertName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  alertDue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  fuelStat: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
  },
  fuelAvg: { fontSize: 24, fontFamily: "Inter_700Bold" },
  fuelLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  fuelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  fuelDate: { fontSize: 14, fontFamily: "Inter_500Medium" },
  fuelDetail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  fuelCost: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  viewAll: { fontSize: 13, fontFamily: "Inter_500Medium", marginTop: 4 },
  emptyCard: { borderRadius: 10, borderWidth: 1, padding: 16 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
});
