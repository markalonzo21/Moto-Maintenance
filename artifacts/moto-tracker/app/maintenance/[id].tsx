import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProgressBar } from "@/components/ProgressBar";
import { StatusBadge } from "@/components/StatusBadge";
import { useMoto } from "@/context/MotoContext";
import { useColors } from "@/hooks/useColors";
import { MaintenanceLog } from "@/types";
import { evaluateMaintenanceStatus, getStatusColor } from "@/utils/maintenanceStatus";

export default function MaintenanceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    motorcycle,
    maintenanceItems,
    maintenanceLogs,
    deleteMaintenanceLog,
    updateMaintenanceItem,
  } = useMoto();

  const item = maintenanceItems.find((i) => i.id === id);
  const logs = useMemo(
    () =>
      maintenanceLogs
        .filter((l) => l.maintenanceItemId === id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [maintenanceLogs, id]
  );

  const statusInfo = useMemo(() => {
    if (!item || !motorcycle) return null;
    return evaluateMaintenanceStatus(item, motorcycle.odometer, maintenanceLogs);
  }, [item, motorcycle, maintenanceLogs]);

  const topPad = Platform.OS === "web" ? insets.top + 67 : 0;

  if (!item) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground, padding: 20 }}>
          Item not found.
        </Text>
      </View>
    );
  }

  function confirmDelete(log: MaintenanceLog) {
    Alert.alert("Delete Log", "Remove this service record?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteMaintenanceLog(log.id),
      },
    ]);
  }

  function toggleEnabled() {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    updateMaintenanceItem(item!.id, { enabled: !item!.enabled });
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad, paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.itemName, { color: colors.foreground }]}>{item.name}</Text>
            <Text style={[styles.interval, { color: colors.mutedForeground }]}>
              {item.intervalType === "distance" &&
                `Every ${item.intervalValue?.toLocaleString()} km`}
              {item.intervalType === "time" &&
                `Every ${item.intervalValue} ${item.unit}`}
              {item.intervalType === "condition" && "Condition-based — check manually"}
            </Text>
          </View>
          {statusInfo && <StatusBadge status={statusInfo.status} />}
        </View>

        {statusInfo && item.intervalType !== "condition" && (
          <View style={styles.progressSection}>
            <ProgressBar
              progress={statusInfo.progressPercent}
              color={getStatusColor(statusInfo.status, colors)}
              height={6}
            />
            <Text
              style={[
                styles.dueIn,
                { color: getStatusColor(statusInfo.status, colors) },
              ]}
            >
              {statusInfo.dueIn}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.toggleRow, { borderTopColor: colors.border }]}
          onPress={toggleEnabled}
          activeOpacity={0.7}
        >
          <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
            {item.enabled ? "Enabled" : "Disabled"}
          </Text>
          <View
            style={[
              styles.toggle,
              { backgroundColor: item.enabled ? colors.primary : colors.muted },
            ]}
          >
            <View
              style={[
                styles.toggleThumb,
                {
                  alignSelf: item.enabled ? "flex-end" : "flex-start",
                  backgroundColor: colors.card,
                },
              ]}
            />
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.logBtn, { backgroundColor: colors.primary }]}
        onPress={() => router.push(`/log-maintenance?itemId=${item.id}`)}
        activeOpacity={0.8}
      >
        <Feather name="plus" size={16} color={colors.primaryForeground} />
        <Text style={[styles.logBtnText, { color: colors.primaryForeground }]}>
          Log Service
        </Text>
      </TouchableOpacity>

      <Text style={[styles.historyLabel, { color: colors.mutedForeground }]}>
        SERVICE HISTORY
      </Text>

      {logs.length === 0 && (
        <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No service records yet.
          </Text>
        </View>
      )}

      {logs.map((log) => (
        <View
          key={log.id}
          style={[styles.logCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.logHeader}>
            <View>
              <Text style={[styles.logDate, { color: colors.foreground }]}>
                {new Date(log.date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
              <Text style={[styles.logOdo, { color: colors.mutedForeground }]}>
                {log.odometer.toLocaleString()} km · {log.isDiy ? "DIY" : "Shop"}
              </Text>
            </View>
            <View style={styles.logRight}>
              {log.cost > 0 && (
                <Text style={[styles.logCost, { color: colors.foreground }]}>
                  {log.cost.toLocaleString()}
                </Text>
              )}
              <TouchableOpacity
                onPress={() => confirmDelete(log)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather name="trash-2" size={14} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>
          {log.notes ? (
            <Text style={[styles.logNotes, { color: colors.mutedForeground }]}>
              {log.notes}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  card: { borderRadius: 12, borderWidth: 1, padding: 16, gap: 14 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  itemName: { fontSize: 18, fontFamily: "Inter_700Bold" },
  interval: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  progressSection: { gap: 6 },
  dueIn: { fontSize: 12, fontFamily: "Inter_500Medium" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 12,
  },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggle: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10 },
  logBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 10,
  },
  logBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  historyLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.8,
    marginTop: 4,
  },
  emptyBox: { borderRadius: 10, borderWidth: 1, padding: 16 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  logCard: { borderRadius: 10, borderWidth: 1, padding: 14, gap: 8 },
  logHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  logDate: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  logOdo: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  logRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  logCost: { fontSize: 14, fontFamily: "Inter_700Bold" },
  logNotes: { fontSize: 13, fontFamily: "Inter_400Regular", fontStyle: "italic" },
});
