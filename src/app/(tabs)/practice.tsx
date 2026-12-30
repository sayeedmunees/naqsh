import Play from "lucide-react-native/icons/play";
import { useState } from "react";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppCard } from "@/components/ui/app-card";
import { AppText } from "@/components/ui/app-text";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { ScreenContainer } from "@/components/ui/screen-container";
import { SectionHeader } from "@/components/ui/section-header";

const modes = ["Daily Review", "Free Practice"] as const;
const scopes = ["Library", "Deck", "Shelf"] as const;
const directions = ["Forward", "Reverse", "Mixed"] as const;
const descriptions = {
  Forward: "Recall the meaning.",
  Reverse: "Recall the original entry.",
  Mixed: "Practice in both directions.",
};

export default function PracticeScreen() {
  const [mode, setMode] = useState<(typeof modes)[number]>("Daily Review");
  const [scope, setScope] = useState<(typeof scopes)[number]>("Library");
  const [direction, setDirection] = useState<(typeof directions)[number]>("Mixed");

  return (
    <ScreenContainer>
      <View className="gap-sm">
        <AppText variant="title" accessibilityRole="header">Practice</AppText>
        <ChoiceGroup label="Practice mode" options={modes} value={mode} onChange={setMode} />
        <AppText variant="small" tone="secondary">
          {mode === "Daily Review"
            ? "Review cards due today."
            : "Your review schedule stays the same."}
        </AppText>
      </View>

      <AppCard className="gap-lg">
        <View className="gap-sm">
          <SectionHeader title="Scope" />
          <ChoiceGroup
            label="Practice scope"
            options={scopes}
            value={scope}
            unavailable={["Deck", "Shelf"]}
            onChange={setScope}
          />
          <AppText variant="small" tone="secondary">No decks or shelves yet.</AppText>
        </View>
        <View className="gap-sm">
          <SectionHeader title="Direction" />
          <ChoiceGroup label="Direction" options={directions} value={direction} onChange={setDirection} />
          <AppText variant="small" tone="secondary">{descriptions[direction]}</AppText>
        </View>
      </AppCard>

      <View className="gap-sm">
        <AppButton label="Start Practice" leading={Play} disabled />
        <AppText variant="small" tone="secondary" className="text-center">
          No saved entries to practice yet.
        </AppText>
      </View>
    </ScreenContainer>
  );
}
