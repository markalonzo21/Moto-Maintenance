import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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

export default function SetupScreen() {
  const colors = useColors();
  const { createMotorcycle } = useMoto();

  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [odometer, setOdometer] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!brand.trim()) e.brand = "Required";
    if (!model.trim()) e.model = "Required";
    const y = parseInt(year, 10);
    if (!year || isNaN(y) || y < 1950 || y > new Date().getFullYear() + 1)
      e.year = "Enter a valid year";
    const o = parseInt(odometer, 10);
    if (!odometer || isNaN(o) || o < 0) e.odometer = "Enter valid odometer reading";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      await createMotorcycle({
        brand: brand.trim(),
        model: model.trim(),
        year: parseInt(year, 10),
        odometer: parseInt(odometer, 10),
      });
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch {
      Alert.alert("Error", "Could not save motorcycle. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primary + "18" }]}>
            <Feather name="tool" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Add Your Motorcycle
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Your maintenance schedule will be set up automatically.
          </Text>
        </View>

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InputField
            label="Brand"
            value={brand}
            onChangeText={setBrand}
            placeholder="e.g. Honda"
            autoCapitalize="words"
            error={errors.brand}
          />
          <InputField
            label="Model"
            value={model}
            onChangeText={setModel}
            placeholder="e.g. Beat Street"
            autoCapitalize="words"
            error={errors.model}
          />
          <InputField
            label="Year"
            value={year}
            onChangeText={setYear}
            placeholder="e.g. 2021"
            keyboardType="number-pad"
            error={errors.year}
          />
          <InputField
            label="Current Odometer"
            value={odometer}
            onChangeText={setOdometer}
            placeholder="e.g. 12500"
            keyboardType="number-pad"
            suffix="km"
            error={errors.odometer}
          />
        </View>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: saving ? colors.mutedForeground : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
            {saving ? "Setting up..." : "Get Started"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 24, paddingTop: 40 },
  header: { alignItems: "center", marginBottom: 32, gap: 10 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center" },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  form: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  btn: {
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
