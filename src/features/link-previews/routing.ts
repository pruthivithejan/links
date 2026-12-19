import type { CardData, CardKind, CardPreviews } from "./model.ts";

interface ParsedLink {
  host: string;
  parts: string[];
}

export const parseLink = (href: string): ParsedLink => {
  try {
    const url = new URL(href);

    return {
      host: url.hostname.replace(/^www\./u, ""),
      parts: url.pathname.split("/").filter(Boolean).map(decodeURIComponent),
    };
  } catch {
    return { host: "", parts: [] };
  }
};

export const getKind = (host: string, parts?: string[]): CardKind => {
  if (
    parts &&
    parts.length !== 1 &&
    (host === "github.com" || host === "x.com" || host === "twitter.com")
  ) {
    return "website";
  }

  if (host === "github.com") {
    return "github";
  }

  if (host === "x.com" || host === "twitter.com") {
    return "x";
  }

  for (const platform of ["linkedin", "facebook", "instagram"] as const) {
    if (host === `${platform}.com` || host.endsWith(`.${platform}.com`)) {
      return platform;
    }
  }

  return "website";
};

export const getUsername = (kind: CardKind, parts: string[]) => {
  if (kind === "website") {
    return "";
  }

  if (kind === "linkedin") {
    return (parts[0] === "in" ? parts[1] : parts.at(-1)) ?? "";
  }

  return (parts[0] || "").replace(/^@/u, "");
};

export const resolveCard = (
  card: CardData,
  previews: CardPreviews,
  fallbackAvatar?: string
) => {
  const { host, parts } = parseLink(card.href);
  const kind = getKind(host, parts);
  const username = getUsername(kind, parts);
  const preview = Object.hasOwn(previews, card.href) ? previews[card.href] : {};

  return {
    card: {
      ...card,
      description: preview.description,
      meta: {
        ...preview,
        avatar: preview.avatar ?? fallbackAvatar,
        fallbackAvatar,
      },
    },
    kind,
    name:
      (preview.name !== undefined && preview.name !== ""
        ? preview.name
        : undefined) ??
      (username || card.title),
    username,
  };
};
