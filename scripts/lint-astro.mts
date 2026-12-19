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

type LintRuleValue = NonNullable<typeof lint.rules>[string];

const isEslintSeverity = (value: LintRuleValue): value is Linter.RuleSeverity =>
  value === "off" ||
  value === "warn" ||
  value === "error" ||
  value === 0 ||
  value === 1 ||
  value === 2;

const toEslintRuleEntry = (
  name: string,
  value: LintRuleValue
): Linter.RuleEntry => {
  if (isEslintSeverity(value)) {
    return value;
  }

  if (Array.isArray(value) && value.length > 0) {
    const [severity, ...options] = value;

    if (isEslintSeverity(severity)) {
      return [severity, ...options];
    }
  }

  throw new Error(`Unsupported ESLint rule configuration for ${name}.`);
};

const rules: Linter.RulesRecord = Object.fromEntries(
  Object.entries(lint.rules)
    .filter(([name]) => name.startsWith("outtrue/"))
    .map(([name, value]) => [name, toEslintRuleEntry(name, value)])
);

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
