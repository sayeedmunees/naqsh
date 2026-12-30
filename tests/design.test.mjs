import assert from "node:assert/strict";
import { test } from "node:test";
import tokens from "../src/constants/tokens.json" with { type: "json" };

const { spacing, icon, type, radius, stroke } = tokens;

test("compact controls fit inside accessible targets without clipping the default line", () => {
  assert.equal(spacing.touch, 48);
  for (const [height, padding, glyph, label, expected] of [
    [spacing.compact, spacing.md, icon.compact, type.label, [32, 12, 16, 13]],
    [spacing.control, spacing.lg, icon.standard, type.button, [36, 16, 18, 14]],
    [spacing.large, spacing.wide, icon.large, type.button, [40, 20, 20, 14]],
  ]) {
    assert.deepEqual([height, padding, glyph, label[0]], expected);
    assert.ok(Math.max(glyph, label[1]) + 2 * (spacing.facePad + stroke.thin) <= height);
    assert.ok(height <= spacing.touch);
    assert.ok(radius.pill >= height / 2);
  }
  assert.equal(spacing.iconFace, 40);
});

test("segmented control insets fit inside the accessible target", () => {
  const track = spacing.touch - 2 * spacing.xs;
  assert.equal(track, 40);
  assert.equal(spacing.segment, 34);
  assert.equal(spacing.segment + 2 * spacing.rail, track);
  assert.ok(type.label[1] + 2 * (spacing.facePad + stroke.thin) <= spacing.segment);
  assert.equal(type.label[1], 18);
  assert.equal(type.small[1], 18);
});

test("screen spacing and Arabic line heights stay independent of compact controls", () => {
  assert.deepEqual([spacing.screen, spacing.section, spacing.panel, spacing.sm], [16, 16, 12, 8]);
  assert.deepEqual(type.vocabulary.slice(0, 2), [32, 56]);
  assert.deepEqual(type.sentence.slice(0, 2), [24, 44]);
  for (const theme of [tokens.dark, tokens.light]) {
    assert.notEqual(theme.cardBorder, theme.border);
    assert.notEqual(theme.cardBorder, theme.focus);
  }
});
