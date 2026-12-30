import { Tabs } from "expo-router/js-tabs";
import BookOpen from "lucide-react-native/icons/book-open";
import Home from "lucide-react-native/icons/home";
import Layers from "lucide-react-native/icons/layers";
import UserRound from "lucide-react-native/icons/user-round";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tabBarOptions, tabButtonProps } from "@/constants/tab-bar";
import tokens from "@/constants/tokens.json";
import { useTheme } from "@/context/theme-provider";

export const unstable_settings = { initialRouteName: "index" };

export default function TabsLayout() {
  const { scheme } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const options = tabBarOptions(tokens, scheme, bottom, fontScale);

  return (
    <View className="flex-1 bg-background">
      <Tabs
        initialRouteName="index"
        backBehavior="initialRoute"
        screenOptions={{
          ...options,
          tabBarButton: (props) => (
            // Pass the press-state style callback directly to the native button.
            <Pressable cssInterop={false} {...tabButtonProps(props, tokens.tabBar.pressedOpacity)} />
          ),
          tabBarLabel: ({ color, children }) => (
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[options.tabBarLabelStyle, { color }]}
            >
              {children}
            </Text>
          ),
        }}
      >
        <Tabs.Screen name="index" options={{
          title: "Home",
          tabBarAccessibilityLabel: "Home",
          tabBarIcon: ({ color }) => <Home color={color} size={tokens.icon.tab} />,
        }} />
        <Tabs.Screen name="library" options={{
          title: "Library",
          tabBarAccessibilityLabel: "Library",
          tabBarIcon: ({ color }) => <BookOpen color={color} size={tokens.icon.tab} />,
        }} />
        <Tabs.Screen name="practice" options={{
          title: "Practice",
          tabBarAccessibilityLabel: "Practice",
          tabBarIcon: ({ color }) => <Layers color={color} size={tokens.icon.tab} />,
        }} />
        <Tabs.Screen name="profile" options={{
          title: "Profile",
          tabBarAccessibilityLabel: "Profile",
          tabBarIcon: ({ color }) => <UserRound color={color} size={tokens.icon.tab} />,
        }} />
      </Tabs>
    </View>
  );
}
