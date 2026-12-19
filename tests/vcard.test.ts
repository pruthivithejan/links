import assert from "node:assert/strict";

import { test } from "vite-plus/test";

import { createVCard } from "@/features/share/vcard.ts";

const profile = {
  codeRepository: "links",
  description: "Profile",
  favicon: { dark: "/dark.svg", light: "/light.svg" },
  githubUsername: "person",
  heading: "Profile",
  profileBio: "Designer; maker, writer\nSecond line",
  profileName: "Zoë Example",
  siteUrl: "https://example.com/",
  slogan: { highlight: "", words: "" },
};

test("builds a contact from actual details and deduplicates links", () => {
  const card = createVCard(
    { ...profile, phone: "+15551234567" },
    {
      quick: [
        { href: "mailto:zoe%40example.com", icon: "mail", label: "Email" },
        { href: "tel:+15551234567", icon: "phone", label: "Phone" },
        { href: "https://example.com/", icon: "link", label: "Website" },
      ],
      rich: [
        { href: "https://github.com/person", icon: "github", title: "GitHub" },
      ],
      small: [],
    }
  );

  assert.match(card, /\r\nFN:Zoë Example\r\n/u);
  assert.match(card, /\r\nNOTE:Designer\\; maker\\, writer\\nSecond line\r\n/u);
  assert.match(card, /\r\nEMAIL:zoe@example\.com\r\n/u);
  assert.match(card, /\r\nTEL:\+15551234567\r\n/u);
  assert.equal(card.match(/\r\nTEL:/gu)?.length, 1);
  assert.equal(card.match(/URL:https:\/\/example\.com\//gu)?.length, 1);
  assert.match(card, /URL:https:\/\/github\.com\/person/u);
  assert.ok(card.endsWith("END:VCARD\r\n"));
});

test("omits unknown phone numbers and folds UTF-8 lines without changing their content", () => {
  const longBio = "é".repeat(90);

  const card = createVCard(
    { ...profile, profileBio: longBio },
    {
      quick: [
        { href: "https://wa.me/username", icon: "whatsapp", label: "WhatsApp" },
      ],
      rich: [],
      small: [],
    }
  );

  assert.doesNotMatch(card, /\r\nTEL:/u);
  assert.match(
    card.replaceAll("\r\n ", ""),
    new RegExp(`NOTE:${longBio}`, "u")
  );

  for (const line of card.split("\r\n")) {
    assert.ok(new TextEncoder().encode(line).length <= 75);
  }
});
