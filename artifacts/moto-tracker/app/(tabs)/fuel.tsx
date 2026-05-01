import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useMoto } from "@/context/MotoContext";
import { useColors } from "@/hooks/useColors";
import { FuelLog } from "@/types";
import { getFuelAnalytics } from "@/utils/fuelCalculations";

export default function FuelScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { fuelLogs, deleteFuelLog } = useMoto();
  const [showAnalytics, setShowAnalytics] = useState(false);

  const analytics = useMemo(() => getFuelAnalytics(fuelLogs), [fuelLogs]);

  const topPad = Platform.OS === "web" ? insets.top + 67 : 0;
  const botPad = Platform.OS === "web" ? 34 : 0;

  function confirmDelete(log: FuelLog) {
    Alert.alert("Delete Fuel Log", "Remove this fuel entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteFuelLog(log.id),
      },
    ]);
  }

  const renderAnalytics = () => {
    if (!showAnalytics) return null;
    return (
      <View style={[styles.analyticsBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.analyticsTitle, { color: colors.foreground }]}>Analytics</Text>
        <View style={styles.analyticsGrid}>
          <View style={styles.analyticItem}>
            <Text style={[styles.analyticValue, { color: colors.foreground }]}>
              {analytics.averageConsumption
                ? `${analytics.averageConsumption.toFixed(2)}`
                : "—"}
            </Text>
            <Text style={[styles.analyticLabel, { color: colors.mutedForeground }]}>
              Avg L/100km
            </Text>
          </View>
          <View style={styles.analyticItem}>
            <Text style={[styles.analyticValue, { color: colors.statusOk }]}>
              {analytics.bestConsumption
                ? `${analytics.bestConsumption.consumption.toFixed(2)}`
                : "—"}
            </Text>
            <Text style={[styles.analyticLabel, { color: colors.mutedForeground }]}>
              Best L/100km
            </Text>
          </View>
          <View style={styles.analyticItem}>
            <Text style={[styles.analyticValue, { color: colors.statusOverdue }]}>
              {analytics.worstConsumption
                ? `${analytics.worstConsumption.consumption.toFixed(2)}`
                : "—"}
            </Text>
            <Text style={[styles.analyticLabel, { color: colors.mutedForeground }]}>
              Worst L/100km
            </Text>
          </View>
          <View style={styles.analyticItem}>
            <Text style={[styles.analyticValue, { color: colors.foreground }]}>
              {analytics.totalFuelCost.toLocaleString()}
            </Text>
            <Text style={[styles.analyticLabel, { color: colors.mutedForeground }]}>
              Total Spent
            </Text>
          </View>
        </View>

        {analytics.monthlyFuelCosts.length > 0 && (
          <View style={styles.monthlySection}>
            <Text style={[styles.monthlyTitle, { color: colors.mutedForeground }]}>
              MONTHLY COST
            </Text>
            {analytics.monthlyFuelCosts.slice(-4).map(({ month, cost }) => {
              const maxCost = Math.max(...analytics.monthlyFuelCosts.map((m) => m.cost));
              const pct = maxCost > 0 ? (cost / maxCost) * 100 : 0;
              return (
                <View key={month} style={styles.monthRow}>
                  <Text style={[styles.monthLabel, { color: colors.foreground }]}>
                    {month}
                  </Text>
                  <View style={[styles.monthBar, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.monthFill,
                        { width: `${pct}%`, backgroundColor: colors.primary },
                      ]}
                    />
                  </View>
                  <Text style={[styles.monthCost, { color: colors.foreground }]}>
                    {cost.toLocaleString()}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad, paddingBottom: insets.bottom + botPad + 80 },
        ]}
        data={fuelLogs}
        keyExtractor={(l) => l.id}
        scrollEnabled={!!fuelLogs.length}
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>
                Fuel Logs
              </Text>
              <TouchableOpacity
                onPress={() => setShowAnalytics((v) => !v)}
                activeOpacity={0.7}
              >
                <Feather
                  name="bar-chart-2"
                  size={20}
                  color={showAnalytics ? colors.primary : colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
            {renderAnalytics()}
          </>
        }
        renderItem={({ item: log }) => (
          <View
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
                {log.station ? (
                  <Text style={[styles.logStation, { color: colors.mutedForeground }]}>
                    {log.station}
                  </Text>
                ) : null}
              </View>
              <View style={styles.logRight}>
                <Text style={[styles.logCost, { color: colors.foreground }]}>
                  {log.totalCost.toLocaleString()}
                </Text>
                <TouchableOpacity onPress={() => confirmDelete(log)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={[styles.logMeta, { borderTopColor: colors.border }]}>
              <Text style={[styles.logMetaText, { color: colors.mutedForeground }]}>
                {log.fuelAmount.toFixed(2)} L
              </Text>
              <Text style={[styles.dot, { color: colors.border }]}>·</Text>
              <Text style={[styles.logMetaText, { color: colors.mutedForeground }]}>
                {log.odometer.toLocaleString()} km
              </Text>
              {log.isFullTank && (
                <>
                  <Text style={[styles.dot, { color: colors.border }]}>·</Text>
                  <Text style={[styles.logMetaText, { color: colors.statusOk }]}>
                    Full
                  </Text>
                </>
              )}
            </View>
            {log.notes ? (
              <Text style={[styles.logNotes, { color: colors.mutedForeground }]}>
                {log.notes}
              </Text>
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="droplet" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No fuel logs yet
            </Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              Tap + to log your first fill-up.
            </Text>
          </View>
        }
      />
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, bottom: insets.bottom + (Platform.OS === "web" ? 34 : 12) + 70 }]}
        onPress={() => router.push("/log-fuel")}
        activeOpacity={0.8}
      >
        <Feather name="plus" size={22} color={colors.primaryForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  headerTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  analyticsBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 4,
    gap: 14,
  },
  analyticsTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  analyticsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  analyticItem: { flex: 1, minWidth: "40%", alignItems: "center" },
  analyticValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  analyticLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  monthlySection: { gap: 8 },
  monthlyTitle: { fontSize: 11, fontFamily: "Inter_500Medium", letterSpacing: 0.5 },
  monthRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  monthLabel: { fontSize: 12, fontFamily: "Inter_400Regular", width: 52 },
  monthBar: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  monthFill: { height: 6, borderRadius: 3 },
  monthCost: { fontSize: 12, fontFamily: "Inter_500Medium", width: 60, textAlign: "right" },
  logCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  logDate: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  logStation: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  logRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  logCost: { fontSize: 15, fontFamily: "Inter_700Bold" },
  logMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    paddingTop: 8,
  },
  logMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  dot: { fontSize: 12 },
  logNotes: { fontSize: 12, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  empty: { padding: 60, alignItems: "center", gap: 8 },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyDesc: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  fab: {
    position: "absolute",
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});
