import type { PropsWithChildren } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = PropsWithChildren<{ scroll?: boolean; inTabs?: boolean }>;

export function ScreenContainer({ children, scroll = true, inTabs = true }: Props) {
  const content = (
    <View className={`w-full max-w-screenContent self-center p-screen gap-section ${scroll ? "" : "flex-1"}`}>
      {children}
    </View>
  );
  return (
    <SafeAreaView className="flex-1 bg-background"
      edges={inTabs ? ["top", "left", "right"] : ["top", "left", "right", "bottom"]}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        ) : content}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
