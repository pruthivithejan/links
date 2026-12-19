/* oxlint-disable anti-slop/no-unsafe-dictionary-type, anti-slop/no-unknown-parameters, anti-slop/no-runtime-typeof -- Validate untrusted stored theme JSON at the browser storage boundary. */
import { THEME_TOKEN_KEYS } from "@/features/theme/colors";
import {
  THEME_AVATARS,
  THEME_FONTS,
  THEME_MODES,
  THEME_PALETTES,
  THEME_QR_COLORS,
  THEME_QR_CORNERS,
  THEME_QR_STYLES,
} from "@/features/theme/registry";
import type {
  ThemeAvatarId,
  ThemeFontId,
  ThemeMode,
  ThemePaletteId,
  ThemeQrColor,
  ThemeQrCorners,
  ThemeQrStyle,
} from "@/features/theme/registry";

export interface ThemeState {
  avatar: ThemeAvatarId;
  borders: boolean;
  font: ThemeFontId;
  headingFont: ThemeFontId;
  mode: ThemeMode;
  palette: ThemePaletteId;
  qrColor: ThemeQrColor;
  qrCorners: ThemeQrCorners;
  qrStyle: ThemeQrStyle;
  shadows: boolean;
}

export interface StoredThemeTokens {
  dark?: Record<string, string>;
  light?: Record<string, string>;
}

export type StoredTheme = Partial<ThemeState> & {
  tokens?: StoredThemeTokens;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isBoolean = (value: unknown): value is boolean =>
  typeof value === "boolean";

const findOptionId = <T extends string>(
  options: readonly { readonly id: T }[],
  value: unknown
): T | undefined => options.find((option) => option.id === value)?.id;

export const isQrStyle = (value: string): value is ThemeQrStyle =>
  THEME_QR_STYLES.some((option) => option.id === value);

export const isQrCorners = (value: string): value is ThemeQrCorners =>
  THEME_QR_CORNERS.some((option) => option.id === value);

export const isQrColor = (value: string): value is ThemeQrColor =>
  THEME_QR_COLORS.some((option) => option.id === value);

const parseTokenMap = (value: unknown): Record<string, string> | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }

  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] =>
      THEME_TOKEN_KEYS.includes(entry[0]) && typeof entry[1] === "string"
  );

  return Object.fromEntries(entries);
};

const parseThemeTokens = (value: unknown): StoredThemeTokens | undefined => {
  if (!isRecord(value)) {
    return undefined;
  }

  const dark = parseTokenMap(value.dark);
  const light = parseTokenMap(value.light);

  return dark || light ? { dark, light } : undefined;
};

export const parseStoredTheme = (raw: string | null): StoredTheme | null => {
  if (raw === null) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isRecord(parsed)) {
    return null;
  }

  const theme: StoredTheme = {};
  const avatar = findOptionId(THEME_AVATARS, parsed.avatar);
  const font = findOptionId(THEME_FONTS, parsed.font);
  const headingFont = findOptionId(THEME_FONTS, parsed.headingFont);
  const mode = findOptionId(THEME_MODES, parsed.mode);
  const palette = findOptionId(THEME_PALETTES, parsed.palette);
  const qrColor = findOptionId(THEME_QR_COLORS, parsed.qrColor);
  const qrCorners = findOptionId(THEME_QR_CORNERS, parsed.qrCorners);
  const qrStyle = findOptionId(THEME_QR_STYLES, parsed.qrStyle);
  const tokens = parseThemeTokens(parsed.tokens);

  if (avatar) {
    theme.avatar = avatar;
  }

  if (isBoolean(parsed.borders)) {
    theme.borders = parsed.borders;
  }

  if (font) {
    theme.font = font;
  }

  if (headingFont) {
    theme.headingFont = headingFont;
  }

  if (mode) {
    theme.mode = mode;
  }

  if (palette) {
    theme.palette = palette;
  }

  if (qrColor) {
    theme.qrColor = qrColor;
  }

  if (qrCorners) {
    theme.qrCorners = qrCorners;
  }

  if (qrStyle) {
    theme.qrStyle = qrStyle;
  }

  if (isBoolean(parsed.shadows)) {
    theme.shadows = parsed.shadows;
  }

  if (tokens) {
    theme.tokens = tokens;
  }

  return theme;
};
