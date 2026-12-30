import type { BottomTabBarButtonProps } from "expo-router/js-tabs";
import type { PressableStateCallbackType, View } from "react-native";
import type tokens from "./tokens.json";
import type { Scheme } from "./theme";

// Keep Router's handlers, tab role, selection state and layout. Drop the
// PlatformPressable effects before handing the props to React Native.
export function tabButtonProps(
  { ref, style, pressColor, pressOpacity, hoverEffect, ...props }: BottomTabBarButtonProps,
  pressedOpacity: number,
) {
  const layout = { alignItems: "center", justifyContent: "center", paddingVertical: 0 } as const;
  return {
    ...props,
    ref: ref && ((view: View | null) => {
      if (typeof ref === "function") return ref(view);
      ref.current = view;
    }),
    android_ripple: null,
    style: ({ pressed }: PressableStateCallbackType) =>
      [style, layout, pressed && { opacity: pressedOpacity }],
  };
}

export function tabBarOptions(
  design: typeof tokens, scheme: Scheme, bottomInset: number, fontScale: number,
) {
  const { tabBar, radius, icon } = design;
  const colors = design[scheme];
  const extra = Math.ceil(tabBar.lineHeight * Math.max(0, fontScale - 1));

  return {
    headerShown: false,
    animation: "none",
    sceneStyle: { backgroundColor: colors.background },
    tabBarShowLabel: true,
    tabBarLabelPosition: "below-icon",
    tabBarAllowFontScaling: true,
    tabBarActiveTintColor: colors.accent,
    tabBarInactiveTintColor: colors.secondary,
    tabBarItemStyle: { flex: 1 },
    // Give both of Router's icon layers the same width, including its wider active layer.
    tabBarIconStyle: { width: "100%", height: icon.tab, marginBottom: tabBar.gap },
    tabBarLabelStyle: {
      fontSize: tabBar.labelSize,
      lineHeight: tabBar.lineHeight,
      includeFontPadding: false,
    },
    tabBarStyle: {
      // Router applies bottom padding inside a custom height. Reserve it once.
      height: tabBar.height + extra + bottomInset,
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.tabBar,
      borderTopRightRadius: radius.tabBar,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      borderTopWidth: 0,
      elevation: 0,
      shadowOpacity: 0,
      overflow: "hidden",
    },
  } as const;
}
