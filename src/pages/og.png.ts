import { readFile } from "node:fs/promises";
import path from "node:path";

import satori from "satori";
import sharp from "sharp";

import { personal } from "../content/registry.ts";

const width = 1200;
const height = 630;
const left = 112;
const top = 56;
const avatarSize = 96;
const element = (type, props) => ({ type, props });
const div = (style, children) => element("div", { style, children });

const avatar = async () => {
  try {
    const response = await fetch(
      `https://avatars.githubusercontent.com/${encodeURIComponent(personal.githubUsername)}`,
      { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) {
      return;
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
    // A build can still generate an image when the avatar is unavailable.
  }
};

export const GET = async () => {
  const [font, avatarImage] = await Promise.all([
    readFile(path.join(process.cwd(), "src/assets/fonts/Switzer-Variable.ttf")),
    avatar(),
  ]);

  const displayName = personal.profileName || personal.githubUsername;

  const displayUrl = personal.siteUrl
    .replace(/^https?:\/\//u, "")
    .replace(/\/$/u, "");

  const background = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#121212"/><g stroke="rgba(255,255,255,0.10)" stroke-width="1" stroke-dasharray="4 5"><path d="M111.5 0V630M1088.5 0V630M0 55.5H1200M0 573.5H1200"/></g></svg>`;

  const portrait = avatarImage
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
          backgroundColor: "#292929",
          color: "#fff",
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
      fontFamily: "Switzer",
    },
    [
      portrait,
      div(
        {
          position: "absolute",
          left,
          bottom: 105,
          display: "flex",
          color: "#fff",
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
          color: "#aaa",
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
    fonts: [{ name: "Switzer", data: font, weight: 600, style: "normal" }],
  });

  const png = await sharp(Buffer.from(background))
    .composite([{ input: Buffer.from(overlay) }])
    .png()
    .toBuffer();

  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
