import { Text, type TextProps } from "react-native";
import type tokens from "@/constants/tokens.json";

const variants = {
  display: "text-display", brand: "text-brand", title: "text-title", heading: "text-heading",
  body: "text-body", small: "text-small", caption: "text-caption",
  label: "text-label", button: "text-button", vocabulary: "text-vocabulary",
  sentence: "text-sentence",
} satisfies Record<keyof typeof tokens.type, string>;

const tones = {
  text: "text-text", secondary: "text-secondary", accent: "text-focus",
  danger: "text-danger", success: "text-success", warning: "text-warning",
  disabled: "text-disabledText", onPrimary: "text-onPrimary", onDanger: "text-onDanger",
};

type Props = TextProps & {
  variant?: keyof typeof variants;
  tone?: keyof typeof tones;
  rtl?: boolean;
};

export function AppText({
  variant = "body", tone = "text", rtl = variant === "vocabulary" || variant === "sentence",
  className = "", style, ...props
}: Props) {
  return (
    <Text
      {...props}
      className={`${variants[variant]} ${tones[tone]} ${className}`}
      style={[rtl && { writingDirection: "rtl", textAlign: "right", includeFontPadding: true }, style]}
    />
  );
}
