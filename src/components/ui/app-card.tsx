import { View, type ViewProps } from "react-native";

const padding = { none: "p-0", compact: "p-md", standard: "p-panel", spacious: "p-lg" };

export function AppCard({ padding: inset = "standard", className = "", ...props }:
  ViewProps & { padding?: keyof typeof padding }) {
  return (
    <View {...props} className={`rounded-card border-thin border-cardBorder bg-surface ${padding[inset]} ${className}`} />
  );
}
