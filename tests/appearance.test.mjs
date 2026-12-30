import assert from "node:assert/strict";
import { test } from "node:test";
import { connect } from "./sqlite.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import tokens from "../src/constants/tokens.json" with { type: "json" };
import { initialize, loadAppearance, saveAppearance, resolveAppearance } from "../src/db/settings.ts";

test("appearance follows the OS only in system mode", () => {
  for (const system of ["dark", "light"]) {
    assert.equal(resolveAppearance("system", system), system);
    assert.equal(resolveAppearance("dark", system), "dark");
    assert.equal(resolveAppearance("light", system), "light");
  }
  assert.equal(resolveAppearance("system", undefined), "light");
});

test("fresh database, repeated migration, reopen, invalid settings and newer version", async (t) => {
  const dir = mkdtempSync("tests/naqsh-");
  const path = dir + "/test.db";
  let db = connect(path);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true });
  });
  await initialize(db);
  assert.equal(db.getFirstAsync("PRAGMA foreign_keys").foreign_keys, 1);
  assert.equal(db.getFirstAsync("PRAGMA user_version").user_version, 2);
  assert.equal(await loadAppearance(db), "system");
  for (const mode of ["dark", "light", "system"]) {
    await saveAppearance(db, mode);
    db.close();
    db = connect(path);
    await initialize(db);
    assert.equal(await loadAppearance(db), mode);
  }
  assert.equal(db.getFirstAsync("SELECT count(*) AS n FROM settings").n, 1);
  await assert.rejects(saveAppearance(db, "invalid"));
  db.execAsync("UPDATE settings SET value = 'invalid'");
  assert.equal(await loadAppearance(db), "system");
  db.execAsync("PRAGMA user_version = 99");
  await assert.rejects(initialize(db), /Unsupported/);
  assert.equal(db.getFirstAsync("PRAGMA user_version").user_version, 99);
});

test("failed migration rolls back schema and version", async (t) => {
  const db = connect(":memory:");
  t.after(db.close);
  const execute = db.execAsync;
  db.execAsync = (sql) => {
    if (sql.startsWith("PRAGMA user_version =")) throw new Error("write failed");
    execute(sql);
  };
  await assert.rejects(initialize(db), /write failed/);
  assert.equal(db.getFirstAsync("PRAGMA user_version").user_version, 0);
  assert.equal(db.getFirstAsync("SELECT name FROM sqlite_master WHERE name='settings'"), null);
});

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const mode of ["light", "dark"]) {
  test(mode + " foreground contrast", () => {
    function check(a, b, min = 4.5) {
      const x = luminance(tokens[mode][a]) + 0.05;
      const y = luminance(tokens[mode][b]) + 0.05;
      const ratio = Math.max(x / y, y / x);
      assert.ok(ratio >= min, a + " on " + b + " = " + ratio);
      return ratio;
    }
    for (const bg of ["surface", "background", "muted", "elevated", "input"]) {
      for (const fg of ["text", "secondary", "success", "warning", "danger", "focus"]) check(fg, bg);
      check("border", bg, 3);
    }
    check("placeholder", "input");
    check("disabledText", "disabled");
    check("onDanger", "danger");
    console.log(mode, "primary button", check("onPrimary", "accent").toFixed(2));
  });
}
