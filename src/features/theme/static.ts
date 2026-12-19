import globalStyles from "../../styles/global.css?raw";

// Read the dark source tokens used by the page, not browser-stored preferences.
const darkTheme = /html\.dark\s*\{(?<tokens>[^}]*)\}/u.exec(globalStyles)
  ?.groups?.tokens;

const darkToken = (name: string) => {
  const value = darkTheme
    ?.split(";")
    .map((declaration) => declaration.trim())
    .find((declaration) => declaration.startsWith(`${name}:`))
    ?.slice(name.length + 1)
    .trim();

  if (!value) {
    throw new Error(`Missing dark theme token: ${name}`);
  }

  return value;
};

export const SOCIAL_THEME = {
  background: darkToken("--bg-page"),
  foreground: darkToken("--text-strong"),
  muted: darkToken("--text-muted"),
  surface: darkToken("--card-bg"),
};
