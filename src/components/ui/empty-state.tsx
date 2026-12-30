import type { LucideIcon } from "lucide-react-native";
import { View } from "react-native";
import { icon } from "@/constants/theme";
import { useTheme } from "@/context/theme-provider";
import { AppButton, type ButtonProps } from "./app-button";
import { AppText } from "./app-text";

type Props = { icon?: LucideIcon; title: string; description?: string; action?: ButtonProps };

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-sm py-xs">
      {Icon && <Icon size={icon.empty} color={colors.secondary} />}
      <AppText variant="heading" className="text-center">{title}</AppText>
      {description && <AppText tone="secondary" className="text-center">{description}</AppText>}
      {action && <AppButton {...action} />}
    </View>
  );
}
