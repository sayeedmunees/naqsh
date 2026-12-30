import { DarkTheme, DefaultTheme, SplashScreen, ThemeProvider as RouterTheme } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme as nativeAppearance, useColorScheme } from "nativewind";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type PropsWithChildren } from "react";
import { View } from "react-native";

import { themes, type Colors, type Scheme } from "@/constants/theme";
import { database } from "@/db/database";
import { loadAppearance, resolveAppearance, saveAppearance, type Preference } from "@/db/settings";

void SplashScreen.preventAutoHideAsync().catch(() => {});

type ThemeState = {
  preference: Preference;
  scheme: Scheme;
  colors: Colors;
  setPreference: (next: Preference) => Promise<void>;
  saving: boolean;
  error: string | null;
};

const ThemeContext = createContext<ThemeState | null>(null);

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme requires ThemeProvider");
  return theme;
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const { colorScheme } = useColorScheme();
  const [preference, select] = useState<Preference | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    let active = true;
    database().then(loadAppearance).then((value) => {
      if (active) select(value);
    }).catch(() => {
      if (!active) return;
      setError("Could not load appearance. Select a mode to retry.");
      select("system");
    });
    return () => { active = false; };
  }, []);

  useLayoutEffect(() => {
    if (preference) {
      // NativeWind observes React Native Appearance, including changes back to system.
      nativeAppearance.set(preference);
    }
  }, [preference]);

  async function setPreference(next: Preference) {
    if (pending.current || (next === preference && !error)) return;
    pending.current = true;
    setSaving(true);
    try {
      await saveAppearance(await database(), next);
      select(next);
      setError(null);
    } catch {
      setError("Could not save appearance. Try again.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  if (!preference) return null;
  const scheme = resolveAppearance(preference, colorScheme);
  const { colors, variables } = themes[scheme];
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const navigation = {
    ...base,
    colors: {
      primary: colors.focus, background: colors.background, card: colors.surface,
      text: colors.text, border: colors.border, notification: colors.danger,
    },
  };

  return (
    <ThemeContext.Provider value={{ preference, scheme, colors, setPreference, saving, error }}>
      <RouterTheme value={navigation}>
        <View style={[variables, { flex: 1, backgroundColor: colors.background }]}
          onLayout={() => SplashScreen.hide()}>
          <StatusBar style={scheme === "dark" ? "light" : "dark"} />
          {children}
        </View>
      </RouterTheme>
    </ThemeContext.Provider>
  );
}
