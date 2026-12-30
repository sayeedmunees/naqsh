import { TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "@/context/theme-provider";
import { AppText } from "./app-text";

type Props = TextInputProps & { label: string; error?: string; disabled?: boolean; rtl?: boolean };

export function AppInput({ label, error, disabled, editable, rtl, multiline, style, ...props }: Props) {
  const { colors } = useTheme();
  const inactive = disabled || editable === false || props.readOnly;
  const state = inactive ? "bg-disabled text-disabledText border-border"
    : error ? "bg-input text-text border-danger" : "bg-input text-text border-border focus:border-focus";
  return (
    <View className="gap-sm">
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        {...props}
        accessibilityHint={[props.accessibilityHint, error].filter(Boolean).join(". ")}
        accessibilityState={{ ...props.accessibilityState, disabled: !!inactive }}
        placeholderTextColor={inactive ? colors.disabledText : colors.placeholder}
        selectionColor={colors.focus}
        editable={!inactive}
        multiline={multiline}
        className={`min-h-touch rounded-input border-thin focus:border-ring px-md py-sm ${state} ${rtl ? "text-sentence" : "text-body"}`}
        style={[
          multiline && { textAlignVertical: "top" },
          rtl && { textAlign: "right", writingDirection: "rtl", includeFontPadding: true },
          style,
        ]}
      />
      {error && <AppText variant="small" tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}
    </View>
  );
}
