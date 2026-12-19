import parser from "@typescript-eslint/parser";
import * as astro from "astro-eslint-parser";
import { ESLint } from "eslint";
import type { Linter } from "eslint";
import outtrue from "outtrue";

import config from "../vite.config.ts";

const args = process.argv.slice(2);
const fix = args.includes("--fix");
const files = args.filter((arg) => arg !== "--fix");

const { lint } = config;

if (!lint?.rules) {
  throw new Error("Vite+ lint rules are not configured.");
}

// SAFETY: Outtrue's shared rule settings use ESLint-compatible severities and options.
const rules = Object.fromEntries(
  Object.entries(lint.rules).filter(([name]) => name.startsWith("outtrue/"))
) as Linter.RulesRecord;

const eslint = new ESLint({
  fix,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ["**/*.astro"],
      languageOptions: {
        parser: astro,
        parserOptions: { extraFileExtensions: [".astro"], parser },
      },
      plugins: { outtrue },
      rules,
      settings: lint.settings,
    },
  ],
});

const results = await eslint.lintFiles(
  files.length ? files : ["src/**/*.astro"]
);

if (fix) {
  await ESLint.outputFixes(results);
}

const formatter = await eslint.loadFormatter("stylish");
const output = await formatter.format(results);

if (output) {
  process.stdout.write(output);
}

if (
  results.some((result) => result.errorCount > 0 || result.warningCount > 0)
) {
  process.exitCode = 1;
}
