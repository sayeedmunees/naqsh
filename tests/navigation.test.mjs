import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { getRoutes } from "expo-router/build/getRoutes.js";
import { getReactNavigationConfig } from "expo-router/build/getReactNavigationConfig.js";
import { TabActions, TabRouter } from "expo-router/build/react-navigation/routers/TabRouter.js";
import { tabBarOptions, tabButtonProps } from "../src/constants/tab-bar.ts";
import tokens from "../src/constants/tokens.json" with { type: "json" };

const root = new URL("../src/app/", import.meta.url);
const source = (path) => readFileSync(new URL(path, root), "utf8");

// Supply file metadata to Expo Router without mounting native views in Node.
function context(key) {
  const code = source(key);
  assert.match(code, /export default /);
  const initial = code.match(/initialRouteName:\s*["']([^"']+)["']/)?.[1];
  return {
    default: () => null,
    unstable_settings: initial ? { initialRouteName: initial } : undefined,
  };
}
context.keys = () => readdirSync(root, { recursive: true })
  .filter((name) => name.endsWith(".tsx"))
  .map((name) => "./" + name.replaceAll("\\", "/"));

test("Android root Stack opens the four JavaScript tabs at Home", () => {
  const tree = getRoutes(context, { platform: "android", importMode: "sync", skipGenerated: true });
  const config = getReactNavigationConfig(tree, true);
  assert.equal(config.initialRouteName, "(tabs)");
  const tabs = config.screens["(tabs)"];
  assert.equal(tabs.initialRouteName, "index");
  assert.deepEqual(tabs.screens, {
    index: "", library: "library", practice: "practice", profile: "profile",
  });

  const layout = source("(tabs)/_layout.tsx");
  assert.match(layout, /import \{ Tabs \} from "expo-router\/js-tabs"/);
  assert.match(layout, /tabBarButton:[\s\S]*?<Pressable cssInterop=\{false\} .*tabButtonProps/);
  assert.doesNotMatch(layout, /NativeTabs/);
  assert.match(layout, /backBehavior="initialRoute"/);
  const screens = layout.matchAll(/<Tabs\.Screen\s+name="([^"]+)"/g);
  assert.deepEqual(Array.from(screens, ([, name]) => name), ["index", "library", "practice", "profile"]);
  assert.deepEqual(Array.from(layout.matchAll(/tabBarAccessibilityLabel: "([^"]+)"/g), m => m[1]),
    ["Home", "Library", "Practice", "Profile"]);
});

test("tab presses only change opacity and preserve selection, long press and Back", () => {
  const router = TabRouter({ initialRouteName: "index", backBehavior: "initialRoute" });
  const config = {
    routeNames: ["index", "library", "practice", "profile"],
    routeParamList: {}, routeGetIdList: {},
  };
  let state = router.getInitialState(config);
  let longPress = false;
  const style = { flex: 1, padding: 5 };
  const props = tabButtonProps({
    style, role: "tab", "aria-label": "Library", "aria-selected": false,
    android_ripple: { borderless: true }, pressOpacity: 1,
    onPress: () => { state = router.getStateForAction(state, TabActions.jumpTo("library"), config); },
    onLongPress: () => { longPress = true; },
  }, tokens.tabBar.pressedOpacity);
  assert.equal(props.android_ripple, null);
  assert.equal(props.role, "tab");
  assert.equal(props["aria-label"], "Library");
  assert.equal(props["aria-selected"], false);
  const centered = { alignItems: "center", justifyContent: "center", paddingVertical: 0 };
  assert.deepEqual(props.style({ pressed: false }), [style, centered, false]);
  assert.deepEqual(props.style({ pressed: true }), [style, centered, { opacity: 0.8 }]);
  props.onLongPress();
  assert.equal(longPress, true);
  assert.equal(state.index, 0);
  props.onPress();
  assert.equal(state.routes[state.index].name, "library");
  assert.equal(tabButtonProps({ "aria-selected": true }, 0.8)["aria-selected"], true);
  assert.equal(router.getStateForAction(state, { type: "GO_BACK" }, config).index, 0);
});

test("attached tab bar reserves the bottom inset once and rounds only its top", () => {
  for (const scheme of ["light", "dark"]) {
    for (const inset of [0, 24, 48]) {
      const options = tabBarOptions(tokens, scheme, inset, 1);
      const bar = options.tabBarStyle;
      assert.equal(options.animation, "none");
      assert.equal(bar.height - inset, 56);
      assert.equal(bar.paddingBottom, undefined); // Router owns the padding.
      assert.equal(bar.position, undefined);
      assert.equal(bar.marginHorizontal, undefined);
      assert.equal(bar.borderTopLeftRadius, 22);
      assert.equal(bar.borderTopRightRadius, 22);
      assert.equal(bar.borderBottomLeftRadius + bar.borderBottomRightRadius, 0);
      assert.equal(bar.backgroundColor, tokens[scheme].surface);
      assert.notEqual(options.sceneStyle.backgroundColor, bar.backgroundColor);
      assert.equal(options.tabBarActiveTintColor, tokens[scheme].accent);
      assert.equal(options.tabBarInactiveTintColor, tokens[scheme].secondary);
      assert.equal(options.tabBarItemStyle.flex, 1);
      assert.equal(options.tabBarIconStyle.width, "100%");
      assert.equal(options.tabBarIconStyle.height, 22);
      assert.equal(options.tabBarIconStyle.marginBottom, 4);
      assert.equal(options.tabBarLabelStyle.fontSize, 12);
      assert.ok(options.tabBarAllowFontScaling && options.tabBarShowLabel);
      assert.ok(tabBarOptions(tokens, scheme, inset, 2).tabBarStyle.height > bar.height);
    }
  }
});
