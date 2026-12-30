import type { ReactNode } from "react";
import { View } from "react-native";
import { AppText } from "./app-text";

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-sm">
      <AppText variant="heading" accessibilityRole="header">{title}</AppText>
      {action}
    </View>
  );
}
