import { z } from "astro/zod";

const linkSchema = z.object({
  href: z.url(),
  icon: z.string(),
});

export const personalProfileSchema = z.object({
  codeRepository: z.string(),
  description: z.string(),
  favicon: z.object({
    dark: z.string(),
    light: z.string(),
  }),
  githubUsername: z.string(),
  heading: z.string(),
  profileBio: z.string().optional(),
  profileName: z.string().optional(),
  phone: z.string().optional(),
  siteUrl: z.url({ protocol: /^https?$/u }),
  slogan: z.object({
    highlight: z.string(),
    words: z.string(),
  }),
});

export const smallLinksSchema = z.array(
  linkSchema.extend({
    description: z.string(),
    title: z.string(),
  })
);

export const quickLinksSchema = z.array(
  linkSchema.extend({
    label: z.string(),
  })
);

export const linkCardsSchema = z.array(
  linkSchema.extend({
    title: z.string(),
  })
);

export type PersonalProfile = z.infer<typeof personalProfileSchema>;

export type SmallLink = z.infer<(typeof smallLinksSchema)["element"]>;

export type QuickLink = z.infer<(typeof quickLinksSchema)["element"]>;

export type LinkCard = z.infer<(typeof linkCardsSchema)["element"]>;

const analyticsId = z.string().trim().min(1);
const scriptUrl = z.url({ protocol: /^https?$/u });

export const analyticsSchema = z
  .array(
    z.discriminatedUnion("provider", [
      z.object({
        provider: z.literal("google"),
        id: analyticsId.regex(/^G-[A-Z0-9]+$/u),
      }),
      z.object({
        provider: z.literal("clarity"),
        id: analyticsId.regex(/^[a-zA-Z0-9]+$/u),
      }),
      z.object({
        provider: z.literal("umami"),
        id: analyticsId,
        scriptUrl: scriptUrl.optional(),
      }),
      z.object({
        provider: z.literal("custom"),
        scriptUrl,
        attributes: z
          .record(z.string().regex(/^data-[a-z0-9-]+$/u), z.string())
          .optional(),
      }),
    ])
  )
  .refine(
    (entries) =>
      entries.filter((entry) => entry.provider === "clarity").length <= 1,
    {
      error: "Only one Clarity project can be configured.",
    }
  );
