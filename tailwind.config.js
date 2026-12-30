const tokens = require("./src/constants/tokens.json");

const map = (source, fn) =>
  Object.fromEntries(Object.entries(source).map(([key, value]) => [key, fn(value, key)]));
const px = (value) => value + "px";

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: map(tokens.light, (_, key) => "var(--naqsh-" + key + ")"),
      spacing: map(tokens.spacing, px),
      maxWidth: { screenContent: px(tokens.screenContent) },
      borderRadius: map(tokens.radius, px),
      borderWidth: map(tokens.stroke, px),
      fontSize: map(tokens.type, ([size, line, weight]) => [
        px(size), { lineHeight: px(line), fontWeight: String(weight) },
      ]),
    },
  },
};
