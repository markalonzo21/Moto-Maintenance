import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { InputField } from "@/components/InputField";
import { useMoto } from "@/context/MotoContext";
import { useColors } from "@/hooks/useColors";

export default function OdometerScreen() {
  const colors = useColors();
  const { motorcycle, updateMotorcycle } = useMoto();
  const [value, setValue] = useState(
    motorcycle ? String(motorcycle.odometer) : ""
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const num = parseInt(value, 10);
    if (!value || isNaN(num) || num < 0) {
      setError("Enter a valid odometer reading");
      return;
    }
    if (motorcycle && num < motorcycle.odometer) {
      Alert.alert(
        "Lower reading?",
        `Current odometer is ${motorcycle.odometer.toLocaleString()} km. Continue anyway?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Update", onPress: () => save(num) },
        ]
      );
      return;
    }
    await save(num);
  }

  async function save(num: number) {
    setSaving(true);
    try {
      await updateMotorcycle({ odometer: num });
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    } catch {
      Alert.alert("Error", "Could not update odometer.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {motorcycle && (
          <Text style={[styles.current, { color: colors.mutedForeground }]}>
            Current: {motorcycle.odometer.toLocaleString()} km
          </Text>
        )}
        <InputField
          label="New Odometer Reading"
          value={value}
          onChangeText={(v) => {
            setValue(v);
            setError("");
          }}
          keyboardType="number-pad"
          suffix="km"
          error={error}
          autoFocus
        />
        <TouchableOpacity
          style={[
            styles.btn,
            { backgroundColor: saving ? colors.mutedForeground : colors.primary },
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
            {saving ? "Updating..." : "Update Odometer"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingTop: 24, gap: 16 },
  current: { fontSize: 14, fontFamily: "Inter_400Regular" },
  btn: { padding: 16, borderRadius: 12, alignItems: "center" },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
