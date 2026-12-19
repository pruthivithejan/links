import { linkSections, personal } from "@/content/registry.ts";
import { createVCard } from "@/features/share/vcard.ts";

export const GET = () =>
  new Response(createVCard(personal, linkSections), {
    headers: { "Content-Type": "text/vcard; charset=utf-8" },
  });
