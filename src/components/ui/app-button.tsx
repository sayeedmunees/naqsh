import type { LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Pressable, View, type PressableProps } from "react-native";

import { icon } from "@/constants/theme";
import { useTheme } from "@/context/theme-provider";
import { AppText } from "./app-text";

const variants = {
  primary: ["bg-accent border-transparent group-focus:border-onPrimary group-active:border-onPrimary", "onPrimary"],
  secondary: ["bg-muted border-transparent group-focus:border-focus group-active:border-focus", "text"],
  outline: ["bg-surface border-border group-focus:border-focus group-active:border-focus", "text"],
  ghost: ["bg-transparent border-transparent group-focus:border-focus group-active:bg-muted", "focus"],
  destructive: ["bg-danger border-transparent group-focus:border-onDanger group-active:border-onDanger", "onDanger"],
  disabled: ["bg-disabled border-transparent", "disabledText"],
} as const;

const sizes = {
  compact: "px-md min-h-compact",
  standard: "px-lg min-h-control",
  large: "px-wide min-h-large",
};

export type ButtonProps = Omit<PressableProps, "children"> & {
  label: string;
  variant?: Exclude<keyof typeof variants, "disabled">;
  size?: keyof typeof sizes;
  leading?: LucideIcon;
  trailing?: LucideIcon;
  loading?: boolean;
};

function Button({
  label, leading: Leading, trailing: Trailing, size = "standard", variant = "primary",
  disabled, loading = false, iconOnly, className = "", ...props
}: ButtonProps & { iconOnly?: boolean }) {
  const { colors } = useTheme();
  const [surface, foreground] = variants[disabled ? "disabled" : variant];
  const color = colors[foreground];
  const tone = foreground === "disabledText" ? "disabled" : foreground === "focus" ? "accent" : foreground;
  const iconSize = iconOnly ? icon.standard : icon[size];
  const blocked = !!disabled || loading;
  const target = iconOnly ? "h-touch w-touch shrink-0 items-center" : "min-h-touch min-w-touch";
  const face = iconOnly ? "h-iconFace w-iconFace" : sizes[size];

  // The pressable owns its full target. Only the inner face is painted.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...props}
      disabled={blocked}
      accessibilityState={{ ...props.accessibilityState, disabled: blocked, busy: loading }}
      className={`group max-w-full justify-center ${target} ${className}`}
    >
      <View className={`flex-row items-center justify-center gap-sm rounded-pill border-thin py-facePad ${surface} ${face}`}>
        {loading && <ActivityIndicator className="absolute" color={color} />}
        {Leading && <Leading opacity={loading ? 0 : 1} color={color} size={iconSize} />}
        {!iconOnly && (
          <AppText
            variant={size === "compact" ? "label" : "button"}
            tone={tone}
            className={loading ? "shrink text-center opacity-0" : "shrink text-center"}
          >
            {label}
          </AppText>
        )}
        {Trailing && <Trailing opacity={loading ? 0 : 1} color={color} size={iconSize} />}
      </View>
    </Pressable>
  );
}

export function AppButton(props: ButtonProps) {
  return <Button {...props} />;
}

export function IconButton({ icon, ...props }: Omit<ButtonProps, "leading" | "trailing"> & { icon: LucideIcon }) {
  return <Button variant="ghost" {...props} leading={icon} iconOnly />;
}
