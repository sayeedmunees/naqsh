import { router } from "expo-router";
import BookOpen from "lucide-react-native/icons/book-open";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Play from "lucide-react-native/icons/play";
import Plus from "lucide-react-native/icons/plus";
import { View, useWindowDimensions } from "react-native";

import { EmptyCollection } from "@/components/collection";
import { AppButton } from "@/components/ui/app-button";
import { AppCard } from "@/components/ui/app-card";
import { AppText } from "@/components/ui/app-text";
import { ScreenContainer } from "@/components/ui/screen-container";
import { SectionHeader } from "@/components/ui/section-header";
import { icon } from "@/constants/theme";
import { useTheme } from "@/context/theme-provider";

export default function HomeScreen() {
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const stackActions = width / fontScale < 288;

  return (
    <ScreenContainer>
      <View className="flex-row flex-wrap items-center justify-between gap-sm">
        <AppText variant="brand" accessibilityRole="header">Naqsh Cards</AppText>
        <AppText variant="brand" rtl tone="accent" accessibilityLanguage="ar">نَقْش</AppText>
      </View>

      <AppCard className="gap-sm">
        <View className="flex-row items-center gap-sm">
          <CalendarDays color={colors.focus} size={icon.standard} />
          <AppText variant="heading" accessibilityRole="header" className="shrink">Daily review</AppText>
        </View>
        <AppText tone="secondary">No cards due today.</AppText>
        <AppButton
          label="Start Practice"
          accessibilityHint="Opens practice setup"
          leading={Play}
          onPress={() => router.navigate("/practice")}
        />
      </AppCard>

      <View className="gap-sm">
        <SectionHeader title="Quick actions" />
        <View className={stackActions ? "" : "flex-row gap-sm"}>
          <AppButton label="Add Entry" leading={Plus} size="compact" className={stackActions ? "" : "flex-1"} disabled />
          <AppButton label="Dictionary" leading={BookOpen} size="compact" className={stackActions ? "" : "flex-1"} disabled />
        </View>
        <AppText variant="small" tone="secondary">Tools in development.</AppText>
      </View>

      <View className="gap-sm">
        <SectionHeader title="Progress" />
        <AppText tone="secondary">No saved entries yet.</AppText>
      </View>

      <View className="gap-sm">
        <SectionHeader
          title="Recent decks"
          action={<AppButton label="Library" variant="ghost" size="compact"
            onPress={() => router.navigate("/library")} />}
        />
        <EmptyCollection view="Decks" />
      </View>
    </ScreenContainer>
  );
}
