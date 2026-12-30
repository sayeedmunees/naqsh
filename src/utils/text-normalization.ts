// NFC preserves distinctions such as أ versus ا. Strip vowel/recitation
// marks only from search keys, leaving letters and other scripts intact.
export function normalizeSearch(text: string) {
  return text.normalize("NFC").toLowerCase()
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .trim();
}
