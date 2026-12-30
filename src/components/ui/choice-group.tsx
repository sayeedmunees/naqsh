import Check from "lucide-react-native/icons/check";
import { useState } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";

import { icon } from "@/constants/theme";
import { useTheme } from "@/context/theme-provider";
import { AppText } from "./app-text";

type Props<T extends string> = {
  label: string;
  options: readonly T[];
  value: NoInfer<T>;
  onChange: (value: T) => void;
  disabled?: boolean;
  unavailable?: readonly NoInfer<T>[];
};

export function ChoiceGroup<T extends string>({
  label, options, value, onChange, disabled, unavailable,
}: Props<T>) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const stacked = width > 0 && width / fontScale < (options.length === 3 ? 276 : 248);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      className={`gap-xs ${stacked ? "" : "flex-row px-rail"}`}
    >
      {/* The track is inset within the hit row. It never intercepts touches. */}
      {!stacked && (
        <View pointerEvents="none" className="absolute inset-x-0 inset-y-xs rounded-pill bg-muted" />
      )}
      {options.map((option) => {
        const checked = value === option;
        const blocked = !!disabled || !!unavailable?.includes(option);
        const surface = checked
          ? "bg-accent group-focus:border-onPrimary group-active:border-onPrimary"
          : blocked ? "bg-disabled" : "bg-muted group-focus:border-focus group-active:border-focus";
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: blocked }}
            disabled={blocked}
            className={`group min-w-touch min-h-touch justify-center py-xs ${stacked ? "" : "flex-1"}`}
            onPress={() => onChange(option)}
          >
            <View className={`my-rail min-h-segment grow flex-row items-center justify-center gap-sm rounded-pill border-thin border-transparent px-md py-facePad ${surface}`}>
              {checked && stacked && <Check color={colors.onPrimary} size={icon.compact} />}
              <AppText
                variant={checked ? "label" : "small"}
                tone={checked ? "onPrimary" : blocked ? "disabled" : "text"}
                className="shrink text-center"
              >
                {option[0].toUpperCase() + option.slice(1)}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
