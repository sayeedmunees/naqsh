import ExternalLink from "lucide-react-native/icons/external-link";
import { useState } from "react";
import { Linking, View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppCard } from "@/components/ui/app-card";
import { AppText } from "@/components/ui/app-text";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { ScreenContainer } from "@/components/ui/screen-container";
import { SectionHeader } from "@/components/ui/section-header";
import { useTheme } from "@/context/theme-provider";
import { preferences } from "@/db/settings";
import { license, repository, version } from "../../../package.json";

const planned = {
  Learning: ["Languages", "Practice preferences", "Offline dictionaries", "Reminders"],
  Data: ["Import and export", "Backup and restore"],
};
const source = repository.url.replace(/\.git$/, "");

export default function ProfileScreen() {
  const { preference, setPreference, saving, error } = useTheme();
  const [linkError, setLinkError] = useState(false);

  async function openSource() {
    setLinkError(false);
    try {
      await Linking.openURL(source);
    } catch {
      setLinkError(true);
    }
  }

  return (
    <ScreenContainer>
      <AppText variant="title" accessibilityRole="header">Profile</AppText>

      <AppCard className="gap-sm">
        <SectionHeader title="Study summary" />
        <View className="flex-row flex-wrap gap-x-md gap-y-sm">
          {["Total entries", "Reviewed entries", "Study time", "Learning streak"].map((metric) => (
            <View key={metric} className="grow basis-2/5" accessible
              accessibilityLabel={metric + ", no data yet"}>
              <AppText variant="small" tone="secondary">{metric}</AppText>
              <AppText variant="button">—</AppText>
            </View>
          ))}
        </View>
      </AppCard>

      <View className="gap-sm">
        <SectionHeader title="Appearance" />
        <ChoiceGroup
          label="Appearance"
          options={preferences}
          value={preference}
          onChange={setPreference}
          disabled={saving}
        />
        {error && <AppText tone="danger" accessibilityLiveRegion="polite">{error}</AppText>}
      </View>

      {Object.entries(planned).map(([title, items]) => (
        <AppCard key={title} className="gap-sm">
          <SectionHeader title={title}
            action={<AppText variant="small" tone="secondary">In development</AppText>} />
          {items.map((item) => <AppText key={item} tone="secondary">{item}</AppText>)}
        </AppCard>
      ))}

      <View className="gap-sm">
        <SectionHeader title="About" />
        <AppText>Naqsh Cards · {version}</AppText>
        <AppText variant="small" tone="secondary" selectable>License · {license}</AppText>
        <AppText variant="small" tone="secondary">
          Your settings stay on this device. Naqsh uses no accounts, ads or analytics.
        </AppText>
        <AppButton
          label="View source on GitHub"
          accessibilityRole="link"
          variant="outline"
          trailing={ExternalLink}
          onPress={openSource}
        />
        {linkError && (
          <AppText selectable tone="danger" accessibilityLiveRegion="polite">
            Could not open the browser. Copy this address instead. {source}
          </AppText>
        )}
      </View>
    </ScreenContainer>
  );
}
