import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Platform,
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
import { MaintenanceStatusInfo } from "@/types";
import { evaluateMaintenanceStatus, getStatusColor } from "@/utils/maintenanceStatus";

export default function MaintenanceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { motorcycle, maintenanceItems, maintenanceLogs } = useMoto();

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

  const topPad = Platform.OS === "web" ? insets.top + 67 : 0;
  const botPad = Platform.OS === "web" ? 34 : 0;

  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topPad,
          paddingBottom: insets.bottom + botPad + 80,
        },
      ]}
      data={statuses}
      keyExtractor={(s) => s.item.id}
      scrollEnabled={!!statuses.length}
      renderItem={({ item: s }) => (
        <TouchableOpacity
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          onPress={() => router.push(`/maintenance/${s.item.id}`)}
          activeOpacity={0.75}
        >
          <View style={styles.row}>
            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.foreground }]}>
                {s.item.name}
              </Text>
              <Text style={[styles.interval, { color: colors.mutedForeground }]}>
                {s.item.intervalType === "distance" &&
                  `Every ${s.item.intervalValue?.toLocaleString()} km`}
                {s.item.intervalType === "time" &&
                  `Every ${s.item.intervalValue} ${s.item.unit}`}
                {s.item.intervalType === "condition" && "Condition-based"}
              </Text>
            </View>
            <View style={styles.right}>
              <StatusBadge status={s.status} />
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </View>
          </View>

          {s.item.intervalType !== "condition" && (
            <View style={styles.progress}>
              <ProgressBar
                progress={s.progressPercent}
                color={getStatusColor(s.status, colors)}
                height={4}
              />
              <Text style={[styles.dueIn, { color: getStatusColor(s.status, colors) }]}>
                {s.dueIn}
              </Text>
            </View>
          )}

          {s.lastLog && (
            <Text style={[styles.lastService, { color: colors.mutedForeground }]}>
              Last service: {new Date(s.lastLog.date).toLocaleDateString()} · {s.lastLog.odometer.toLocaleString()} km
            </Text>
          )}
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Add your motorcycle to see maintenance schedule.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 8 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  info: { flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  interval: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  right: { flexDirection: "row", alignItems: "center", gap: 8 },
  progress: { gap: 4 },
  dueIn: { fontSize: 12, fontFamily: "Inter_500Medium" },
  lastService: { fontSize: 11, fontFamily: "Inter_400Regular" },
  empty: { padding: 40, alignItems: "center" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
});
