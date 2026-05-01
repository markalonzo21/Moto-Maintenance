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
import { OCRResult } from "@/types";
import { parseReceiptOCR, isLowConfidence } from "@/utils/ocrParser";

export default function LogFuelScreen() {
  const colors = useColors();
  const { motorcycle, addFuelLog } = useMoto();

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [odometer, setOdometer] = useState(
    motorcycle ? String(motorcycle.odometer) : ""
  );
  const [fuelAmount, setFuelAmount] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [isFullTank, setIsFullTank] = useState(true);
  const [station, setStation] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [scanning, setScanning] = useState(false);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!date) e.date = "Required";
    const o = parseInt(odometer, 10);
    if (!odometer || isNaN(o) || o < 0) e.odometer = "Enter valid odometer";
    const f = parseFloat(fuelAmount.replace(",", "."));
    if (!fuelAmount || isNaN(f) || f <= 0) e.fuelAmount = "Enter fuel amount";
    const c = parseFloat(totalCost.replace(",", "."));
    if (!totalCost || isNaN(c) || c <= 0) e.totalCost = "Enter total cost";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      await addFuelLog({
        date: new Date(date).toISOString(),
        odometer: parseInt(odometer, 10),
        fuelAmount: parseFloat(fuelAmount.replace(",", ".")),
        totalCost: parseFloat(totalCost.replace(",", ".")),
        isFullTank,
        station: station.trim(),
        notes: notes.trim(),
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

  async function handleScanReceipt() {
    if (Platform.OS === "web") {
      Alert.alert("Not supported", "Receipt scanning is only available on mobile.");
      return;
    }

    try {
      const { Camera } = await import("expo-camera");
      const { status } = await Camera.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Camera access required", "Please allow camera access in settings.");
        return;
      }

      setScanning(true);

      const ImagePicker = await import("expo-image-picker");
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        quality: 0.9,
        base64: false,
      });

      if (result.canceled) {
        setScanning(false);
        return;
      }

      Alert.alert(
        "Receipt Captured",
        "OCR processing simulated. In production, connect to Google ML Kit or AWS Textract. Pre-filling with sample data for demo.",
        [{ text: "OK" }]
      );

      const demoText = `Pertamina SPBU 3412
Date: ${today}
Volume: 4.52 L
Price/L: Rp 10000
Total: Rp 45200`;

      const parsed = parseReceiptOCR(demoText);
      setOcrResult(parsed);
      applyOcr(parsed);
    } catch (err) {
      Alert.alert("Error", "Could not access camera.");
    } finally {
      setScanning(false);
    }
  }

  function applyOcr(result: OCRResult) {
    if (result.date) {
      setDate(new Date(result.date).toISOString().split("T")[0]);
    }
    if (result.fuelAmount) setFuelAmount(String(result.fuelAmount));
    if (result.totalCost) setTotalCost(String(result.totalCost));
    if (result.station) setStation(result.station);
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={[
            styles.scanBtn,
            { borderColor: colors.primary, backgroundColor: colors.accent },
          ]}
          onPress={handleScanReceipt}
          disabled={scanning}
          activeOpacity={0.7}
        >
          <Feather
            name={scanning ? "loader" : "camera"}
            size={18}
            color={colors.primary}
          />
          <Text style={[styles.scanText, { color: colors.primary }]}>
            {scanning ? "Scanning..." : "Scan Receipt"}
          </Text>
        </TouchableOpacity>

        {ocrResult && (
          <View style={[styles.ocrBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.ocrTitle, { color: colors.foreground }]}>
              Fields auto-filled from receipt
            </Text>
            {Object.entries(ocrResult.confidence).map(([field, score]) => {
              if (!score) return null;
              return (
                <View key={field} style={styles.ocrRow}>
                  <Text style={[styles.ocrField, { color: colors.mutedForeground }]}>
                    {field}
                  </Text>
                  <View
                    style={[
                      styles.ocrConfidence,
                      {
                        backgroundColor: isLowConfidence(score)
                          ? colors.statusSoon + "33"
                          : colors.statusOk + "22",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.ocrConfidenceText,
                        {
                          color: isLowConfidence(score)
                            ? colors.statusSoon
                            : colors.statusOk,
                        },
                      ]}
                    >
                      {isLowConfidence(score) ? "Low" : "OK"} ({Math.round(score * 100)}%)
                    </Text>
                  </View>
                </View>
              );
            })}
            <Text style={[styles.ocrNote, { color: colors.mutedForeground }]}>
              Review fields before saving. Odometer must be entered manually.
            </Text>
          </View>
        )}

        <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <InputField
            label="Date"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            error={errors.date}
          />
          <InputField
            label="Odometer *"
            value={odometer}
            onChangeText={setOdometer}
            keyboardType="number-pad"
            suffix="km"
            error={errors.odometer}
          />
          <InputField
            label="Fuel Amount"
            value={fuelAmount}
            onChangeText={setFuelAmount}
            keyboardType="decimal-pad"
            suffix="L"
            error={errors.fuelAmount}
          />
          <InputField
            label="Total Cost"
            value={totalCost}
            onChangeText={setTotalCost}
            keyboardType="decimal-pad"
            error={errors.totalCost}
          />
          <InputField
            label="Station (optional)"
            value={station}
            onChangeText={setStation}
            placeholder="e.g. Pertamina"
          />
          <InputField
            label="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Any notes..."
          />

          <View style={styles.fullTankRow}>
            <Text style={[styles.fullTankLabel, { color: colors.foreground }]}>
              Full tank fill-up
            </Text>
            <TouchableOpacity
              style={[
                styles.toggle,
                { backgroundColor: isFullTank ? colors.primary : colors.muted },
              ]}
              onPress={() => setIsFullTank((v) => !v)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.toggleThumb,
                  {
                    alignSelf: isFullTank ? "flex-end" : "flex-start",
                    backgroundColor: colors.card,
                  },
                ]}
              />
            </TouchableOpacity>
          </View>
          <Text style={[styles.fullTankNote, { color: colors.mutedForeground }]}>
            Consumption is calculated only between full-tank entries.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.saveBtn,
            { backgroundColor: saving ? colors.mutedForeground : colors.primary },
          ]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {saving ? "Saving..." : "Save Fuel Log"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingTop: 16, gap: 14 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  scanText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  ocrBanner: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  ocrTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  ocrRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ocrField: { fontSize: 12, fontFamily: "Inter_400Regular", textTransform: "capitalize" },
  ocrConfidence: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  ocrConfidenceText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  ocrNote: { fontSize: 11, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  form: { borderRadius: 12, borderWidth: 1, padding: 16, gap: 4 },
  fullTankRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  fullTankLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggle: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10 },
  fullTankNote: { fontSize: 11, fontFamily: "Inter_400Regular", fontStyle: "italic" },
  saveBtn: { padding: 16, borderRadius: 12, alignItems: "center" },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
