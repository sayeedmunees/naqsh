import BookOpen from "lucide-react-native/icons/book-open";
import Folder from "lucide-react-native/icons/folder";
import Layers from "lucide-react-native/icons/layers";

import { AppCard } from "./ui/app-card";
import { AppText } from "./ui/app-text";
import { EmptyState } from "./ui/empty-state";

export const views = ["All", "Decks", "Shelves"] as const;
export type LibraryView = (typeof views)[number];

const empty = {
  All: { icon: BookOpen, title: "No entries yet", description: "Words, phrases and sentences will appear here with their meanings." },
  Decks: { icon: Layers, title: "No decks yet", description: "Decks group related entries for practice." },
  Shelves: { icon: Folder, title: "No shelves yet", description: "Shelves keep related decks together." },
};

export function EmptyCollection({ view }: { view: LibraryView }) {
  return (
    <AppCard padding="compact">
      <EmptyState {...empty[view]} />
    </AppCard>
  );
}

// Presentation only. Both entries and collections can wrap to multiple lines.
export type CollectionItem = {
  id: string;
  title: string;
  detail?: string;
  titleRtl?: boolean;
  detailRtl?: boolean;
};

export function CollectionRow({ item }: { item: CollectionItem }) {
  return (
    <AppCard className="gap-xs">
      <AppText variant={item.titleRtl ? "sentence" : "heading"}>{item.title}</AppText>
      {item.detail && (
        <AppText tone="secondary" variant={item.detailRtl ? "sentence" : "body"}>
          {item.detail}
        </AppText>
      )}
    </AppCard>
  );
}
