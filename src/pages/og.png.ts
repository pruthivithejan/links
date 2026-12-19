import { readFile } from "node:fs/promises";
import path from "node:path";

import satori from "satori";
import type { CSSProperties } from "satori/jsx";
import sharp from "sharp";

import { personal } from "@/content/registry.ts";
import {
  SOCIAL_FONT_FAMILY,
  SOCIAL_FONT_FILE,
} from "@/features/theme/registry.ts";
import { SOCIAL_THEME } from "@/features/theme/static.ts";

const width = 1200;
const height = 630;
const left = 112;
const top = 56;
const avatarSize = 96;

interface SocialElement {
  type: string;
  props: {
    children?: string | SocialElement[];
    height?: number;
    src?: string;
    style: CSSProperties;
    width?: number;
  };
}

const element = (
  type: string,
  props: SocialElement["props"]
): SocialElement => ({ type, props });

const div = (style: CSSProperties, children: string | SocialElement[]) =>
  element("div", { style, children });

const avatar = async (): Promise<string | undefined> => {
  try {
    const response = await fetch(
      `https://avatars.githubusercontent.com/${encodeURIComponent(personal.githubUsername)}`,
      { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
      return undefined;
    }

    const size = avatarSize * 2;

    const mask = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white" /></svg>`
    );

    const png = await sharp(Buffer.from(await response.arrayBuffer()))
      .resize(size, size, { fit: "cover" })
      .grayscale()
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer();

    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return undefined;
  }
};

export const GET = async () => {
  const [font, avatarImage] = await Promise.all([
    readFile(path.join(process.cwd(), "src/assets/fonts", SOCIAL_FONT_FILE)),
    avatar(),
  ]);

  const displayName =
    personal.profileName !== undefined && personal.profileName !== ""
      ? personal.profileName
      : personal.githubUsername;

  const displayUrl = personal.siteUrl
    .replace(/^https?:\/\//u, "")
    .replace(/\/$/u, "");

  const portrait =
    avatarImage !== undefined && avatarImage !== ""
      ? element("img", {
          src: avatarImage,
          width: avatarSize,
          height: avatarSize,
          style: {
            position: "absolute",
            left,
            top,
            width: avatarSize,
            height: avatarSize,
          },
        })
      : div(
          {
            position: "absolute",
            left,
            top,
            width: avatarSize,
            height: avatarSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            backgroundColor: SOCIAL_THEME.surface,
            color: SOCIAL_THEME.foreground,
            fontSize: 36,
          },
          displayName.slice(0, 1).toUpperCase()
        );

  const markup = div(
    {
      width: "100%",
      height: "100%",
      display: "flex",
      position: "relative",
      fontFamily: SOCIAL_FONT_FAMILY,
      backgroundColor: SOCIAL_THEME.background,
    },
    [
      portrait,
      div(
        {
          position: "absolute",
          left,
          bottom: 105,
          display: "flex",
          color: SOCIAL_THEME.foreground,
          fontSize: 56,
          fontWeight: 600,
          lineHeight: 1.15,
          maxWidth: 960,
        },
        personal.heading
      ),
      div(
        {
          position: "absolute",
          left,
          bottom: 63,
          display: "flex",
          color: SOCIAL_THEME.muted,
          fontSize: 25,
          maxWidth: 960,
        },
        displayUrl
      ),
    ]
  );

  const overlay = await satori(markup, {
    width,
    height,
    fonts: [
      { name: SOCIAL_FONT_FAMILY, data: font, weight: 600, style: "normal" },
    ],
  });

  const png = await sharp(Buffer.from(overlay)).png().toBuffer();

  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
