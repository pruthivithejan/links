import outtrue from "outtrue/configs/all.json" with { type: "json" };
import ultracite from "ultracite/oxfmt";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { defineConfig } from "vite-plus";

const outtrueRules = Object.fromEntries(
  Object.entries(outtrue.rules).flatMap(([name, rule]) => {
    if (name === "outtrue/layout-only-classname") {
      return [];
    }

    if (rule !== "error" && rule !== "warn") {
      throw new Error(`Unexpected Outtrue rule configuration: ${name}`);
    }

    return [[name, rule]];
  })
);

export default defineConfig({
  resolve: { tsconfigPaths: true },
  fmt: {
    ...ultracite,
  },
  lint: {
    extends: [core, antiSlop],
    ignorePatterns: [...(core.ignorePatterns ?? []), "dist/**", ".astro/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      ...(antiSlop.jsPlugins ?? []),
      ...outtrue.jsPlugins,
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    ],
    rules: {
      ...outtrueRules,
      "outtrue/layout-only-classname": [
        "error",
        {
          slots: true,
          allowFor: {
            Avatar: [
              "^border(?:-4)?$",
              "^border-\\(--(?:card-bg|border)\\)$",
              "^bg-\\(--chip-bg\\)$",
              "^bg-\\[image:var\\(--brand-(?:facebook|linkedin)-gradient\\)\\]$",
              "^text-\\(--(?:brand-contrast|text-muted)\\)$",
            ],
            Button: [
              "^quick-link$",
              "^share-(?:back|action)$",
              "^tl-(?:icon-btn|palette|switch|action(?:--primary)?|trigger)$",
              "^t-morph-plus$",
              "^opacity-0$",
              "^animate-\\[enter_500ms_forwards\\]$",
              "^text-\\(--text-(?:muted|strong)\\)$",
              "^transition-colors$",
              "^duration-150$",
            ],
            CardContent: ["^p[xybt]?-(?:3|4|5)$"],
            CardDescription: ["^text-(?:xs|sm)$"],
            CardMedia: ["^website-card-media$"],
            CardTitle: ["^text-(?:base|lg)$"],
            CopyButton: [
              "^copy-link$",
              "^opacity-(?:0|100)$",
              "^group-hover:opacity-100$",
              "^group-focus-within:opacity-100$",
              "^focus-visible:opacity-100$",
            ],
          },
        },
      ],
      "outtrue/no-comments": [
        "error",
        {
          allow: [
            "SAFETY:",
            "Four modules",
            "The image renderer",
            "Allow mobile browsers",
            "vCard 3\\.0",
          ],
          jsdoc: true,
        },
      ],
      "unicorn/filename-case": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    settings: { outtrue: { primitives: "src/components/ui" } },
  },
  staged: {
    "*.astro": ["vp check --fix", "node scripts/lint-astro.mts"],
    "*.{css,js,jsx,json,jsonc,md,mjs,mts,cjs,cts,toml,ts,tsx}":
      "vp check --fix",
  },
});
