import { vars } from "nativewind";
import tokens from "./tokens.json";

export type Scheme = "light" | "dark";
export type Colors = typeof tokens.light;
export const { icon } = tokens;

function variables(colors: Colors) {
  return vars(Object.fromEntries(
    Object.entries(colors).map(([key, value]) => ["--naqsh-" + key, value]),
  ));
}

export const themes = {
  light: { colors: tokens.light, variables: variables(tokens.light) },
  dark: { colors: tokens.dark, variables: variables(tokens.dark) },
};
