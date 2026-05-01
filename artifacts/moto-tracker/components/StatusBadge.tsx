import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { MaintenanceStatus } from "@/types";

interface Props {
  status: MaintenanceStatus;
}

export function StatusBadge({ status }: Props) {
  const colors = useColors();

  const config = {
    OK: { label: "OK", bg: colors.statusOk + "22", text: colors.statusOk },
    DUE_SOON: { label: "Soon", bg: colors.statusSoon + "22", text: colors.statusSoon },
    OVERDUE: { label: "Overdue", bg: colors.statusOverdue + "22", text: colors.statusOverdue },
  };

  const { label, bg, text } = config[status];

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
});
