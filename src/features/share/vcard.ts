import type {
  LinkCard,
  PersonalProfile,
  QuickLink,
  SmallLink,
} from "@/content/schemas.ts";

interface ContactSections {
  quick: QuickLink[];
  rich: LinkCard[];
  small: SmallLink[];
}

const textValue = (value: string) =>
  value
    .replaceAll("\\", "\\\\")
    .replaceAll(/\r\n|\r|\n/gu, "\\n")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,");

// vCard 3.0 folds content lines after at most 75 UTF-8 octets.
const foldLine = (line: string) => {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let length = 0;

  for (const character of line) {
    const size = encoder.encode(character).length;

    if (length + size > 75) {
      lines.push(current);
      current = " ";
      length = 1;
    }

    current += character;
    length += size;
  }

  lines.push(current);

  return lines.join("\r\n");
};

export const createVCard = (
  profile: PersonalProfile,
  sections: ContactSections
) => {
  const name =
    profile.profileName !== undefined && profile.profileName !== ""
      ? profile.profileName
      : profile.githubUsername;

  const hrefs = [
    profile.siteUrl,
    ...sections.quick.map(({ href }) => href),
    ...sections.rich.map(({ href }) => href),
    ...sections.small.map(({ href }) => href),
  ];

  const urls = new Set<string>();
  const emails = new Set<string>();
  const phones = new Set<string>();

  const trimmedPhone = profile.phone?.trim();

  if (trimmedPhone !== undefined && trimmedPhone !== "") {
    phones.add(trimmedPhone);
  }

  for (const href of hrefs) {
    try {
      const url = new URL(href);

      if (url.protocol === "mailto:") {
        for (const email of decodeURIComponent(url.pathname).split(",")) {
          if (email.trim()) {
            emails.add(email.trim());
          }
        }
      } else if (url.protocol === "tel:") {
        phones.add(decodeURIComponent(url.pathname));
      } else if (url.protocol === "https:" || url.protocol === "http:") {
        urls.add(url.href);
      }
    } catch {
      // Skip malformed or undecodable links instead of inventing contact data.
    }
  }

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:;;;;",
    `FN:${textValue(name)}`,
    ...(profile.profileBio !== undefined && profile.profileBio !== ""
      ? [`NOTE:${textValue(profile.profileBio)}`]
      : []),
    ...[...emails].map((email) => `EMAIL:${textValue(email)}`),
    ...[...phones].map((phone) => `TEL:${textValue(phone)}`),
    ...[...urls].map((url) => `URL:${url}`),
    "END:VCARD",
  ];

  return `${lines.map(foldLine).join("\r\n")}\r\n`;
};
