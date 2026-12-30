import { Text, View } from "react-native";

export function Placeholder({ title }: { title: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-black">
      <Text accessibilityRole="header" className="text-black dark:text-white">
        {title}
      </Text>
    </View>
  );
}
