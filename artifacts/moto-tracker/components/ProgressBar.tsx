import React from "react";
import { StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  progress: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ progress, color, height = 4 }: Props) {
  const colors = useColors();
  const clamp = Math.min(Math.max(progress, 0), 100);
  const barColor = color ?? colors.primary;

  return (
    <View style={[styles.track, { height, backgroundColor: colors.border }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamp}%`,
            height,
            backgroundColor: barColor,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
  },
});
