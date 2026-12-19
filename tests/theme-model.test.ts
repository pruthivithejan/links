import assert from "node:assert/strict";

import { test } from "vite-plus/test";

import {
  isQrColor,
  isQrCorners,
  isQrStyle,
  parseStoredTheme,
} from "@/features/theme/model.ts";

test("parses valid stored theme preferences and filters unknown tokens", () => {
  const parsed = parseStoredTheme(
    JSON.stringify({
      avatar: "circle",
      borders: false,
      font: "manrope",
      headingFont: "lora",
      mode: "dark",
      palette: "ocean",
      qrColor: "theme",
      qrCorners: "rounded",
      qrStyle: "dots",
      shadows: true,
      tokens: {
        dark: {
          "--bg-page": "#000000",
          "--unknown-token": "#ffffff",
        },
        light: {
          "--primary": "#111111",
        },
      },
    })
  );

  assert.deepEqual(parsed, {
    avatar: "circle",
    borders: false,
    font: "manrope",
    headingFont: "lora",
    mode: "dark",
    palette: "ocean",
    qrColor: "theme",
    qrCorners: "rounded",
    qrStyle: "dots",
    shadows: true,
    tokens: {
      dark: { "--bg-page": "#000000" },
      light: { "--primary": "#111111" },
    },
  });
});

test("ignores invalid stored fields and rejects malformed JSON", () => {
  assert.equal(parseStoredTheme(null), null);
  assert.equal(parseStoredTheme("{bad json"), null);
  assert.equal(parseStoredTheme("[]"), null);

  assert.deepEqual(
    parseStoredTheme(
      JSON.stringify({
        borders: "yes",
        font: "unknown-font",
        mode: "dark",
        palette: "not-a-palette",
      })
    ),
    { mode: "dark" }
  );
});

test("validates QR option guards", () => {
  assert.equal(isQrStyle("dots"), true);
  assert.equal(isQrStyle("striped"), false);
  assert.equal(isQrCorners("rounded"), true);
  assert.equal(isQrCorners("sharp"), false);
  assert.equal(isQrColor("theme"), true);
  assert.equal(isQrColor("neon"), false);
});
