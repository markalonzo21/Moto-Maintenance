import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { InputField } from "@/components/InputField";
import { useMoto } from "@/context/MotoContext";
import { useColors } from "@/hooks/useColors";

export default function LogMaintenanceScreen() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const colors = useColors();
  const { motorcycle, maintenanceItems, addMaintenanceLog } = useMoto();

  const item = maintenanceItems.find((i) => i.id === itemId);

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [odometer, setOdometer] = useState(
    motorcycle ? String(motorcycle.odometer) : ""
  );
  const [cost, setCost] = useState("");
  const [notes, setNotes] = useState("");
  const [isDiy, setIsDiy] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!date) e.date = "Required";
    const o = parseInt(odometer, 10);
    if (!odometer || isNaN(o) || o < 0) e.odometer = "Enter valid odometer";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!item || !validate()) return;
    setSaving(true);
    try {
      await addMaintenanceLog({
        maintenanceItemId: item.id,
        date: new Date(date).toISOString(),
        odometer: parseInt(odometer, 10),
        notes: notes.trim(),
        cost: parseFloat(cost) || 0,
        isDiy,
      });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch {
      Alert.alert("Error", "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!item) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground, padding: 20 }}>
          Maintenance item not found.
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.itemName, { color: colors.foreground }]}>
          {item.name}
        </Text>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InputField
            label="Date"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            error={errors.date}
          />
          <InputField
            label="Odometer"
            value={odometer}
            onChangeText={setOdometer}
            keyboardType="number-pad"
            suffix="km"
            error={errors.odometer}
          />
          <InputField
            label="Cost (optional)"
            value={cost}
            onChangeText={setCost}
            keyboardType="decimal-pad"
            placeholder="0"
          />
          <InputField
            label="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Parts used, shop name, etc."
            multiline
          />

          <View style={styles.serviceType}>
            <Text style={[styles.serviceLabel, { color: colors.mutedForeground }]}>
              SERVICE TYPE
            </Text>
            <View style={styles.toggleBtns}>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: isDiy ? colors.primary : colors.secondary,
                    borderColor: isDiy ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setIsDiy(true)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.toggleBtnText,
                    { color: isDiy ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  DIY
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleBtn,
                  {
                    backgroundColor: !isDiy ? colors.primary : colors.secondary,
                    borderColor: !isDiy ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setIsDiy(false)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.toggleBtnText,
                    { color: !isDiy ? colors.primaryForeground : colors.foreground },
                  ]}
                >
                  Shop
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.mutedForeground : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {saving ? "Saving..." : "Save Service Log"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  scroll: { padding: 20, paddingTop: 16, gap: 16 },
  itemName: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 4 },
  form: { borderRadius: 12, borderWidth: 1, padding: 16 },
  serviceType: { gap: 8 },
  serviceLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  toggleBtns: { flexDirection: "row", gap: 10 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  toggleBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  saveBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
