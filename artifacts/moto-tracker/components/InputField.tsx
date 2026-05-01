import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props extends TextInputProps {
  label: string;
  error?: string;
  suffix?: string;
}

export function InputField({ label, error, suffix, style, ...props }: Props) {
  const colors = useColors();

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          {
            borderColor: error ? colors.destructive : colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.foreground, flex: 1 }, style]}
          placeholderTextColor={colors.mutedForeground}
          {...props}
        />
        {suffix && (
          <Text style={[styles.suffix, { color: colors.mutedForeground }]}>
            {suffix}
          </Text>
        )}
      </View>
      {error && (
        <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  suffix: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginLeft: 6,
  },
  error: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
  },
});
