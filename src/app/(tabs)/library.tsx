import Plus from "lucide-react-native/icons/plus";
import Search from "lucide-react-native/icons/search";
import SlidersHorizontal from "lucide-react-native/icons/sliders-horizontal";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { FlatList, Keyboard, View } from "react-native";

import {
  CollectionRow, EmptyCollection, views, type CollectionItem, type LibraryView,
} from "@/components/collection";
import { AppButton, IconButton } from "@/components/ui/app-button";
import { AppInput } from "@/components/ui/app-input";
import { AppText } from "@/components/ui/app-text";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenContainer } from "@/components/ui/screen-container";

export default function LibraryScreen() {
  const [view, setView] = useState<LibraryView>("All");
  const [query, setQuery] = useState("");

  function changeView(next: LibraryView) {
    Keyboard.dismiss();
    setQuery("");
    setView(next);
  }

  return (
    <ScreenContainer scroll={false}>
      <FlatList<CollectionItem>
        data={[]}
        renderItem={({ item }) => <CollectionRow item={item} />}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View className="gap-sm pb-md">
            <View className="flex-row flex-wrap items-center justify-between gap-sm">
              <AppText variant="title" accessibilityRole="header">Library</AppText>
              <AppButton label="Add Entry" size="compact" leading={Plus} disabled />
            </View>
            <ChoiceGroup label="Library view" options={views} value={view} onChange={changeView} />
            <View className="flex-row items-end gap-sm">
              <View className="flex-1">
                <AppInput
                  label={view === "All" ? "Search entries" : "Search " + view.toLowerCase()}
                  placeholder={view === "All" ? "Word or meaning" : "Name"}
                  value={query}
                  onChangeText={setQuery}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                  onSubmitEditing={Keyboard.dismiss}
                />
              </View>
              {query.length > 0 ? (
                <IconButton label="Clear search" icon={X} onPress={() => setQuery("")} />
              ) : (
                <IconButton label="Filter library" icon={SlidersHorizontal} disabled />
              )}
            </View>
          </View>
        }
        ListEmptyComponent={query.trim() ? (
          <EmptyState icon={Search} title="No matches" description="This collection is empty." />
        ) : <EmptyCollection view={view} />}
      />
    </ScreenContainer>
  );
}
