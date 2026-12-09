import { cacheLife, cacheTag } from "next/cache";
import { memoryGuides } from "./memory";
import type { GuideRepository } from "./repository";
import type { Guide } from "./types";

export type { Guide, GuideSection, GuideText } from "./types";

// The one line to change when guides move to a database or CMS (ADR 0003).
const repo: GuideRepository = memoryGuides;

export const guideTags = {
  all: "guides",
  guide: (slug: string) => `guide:${slug}`,
};

export async function getGuides(): Promise<Guide[]> {
  "use cache";
  cacheLife("max");
  cacheTag(guideTags.all);
  return repo.listGuides();
}

/** Newest first. */
export async function getGuidesByDate(): Promise<Guide[]> {
  return [...(await getGuides())].sort((a, b) => b.published.localeCompare(a.published));
}

export async function getGuide(slug: string): Promise<Guide | null> {
  "use cache";
  cacheLife("max");
  cacheTag(guideTags.all, guideTags.guide(slug));
  return repo.findGuide(slug);
}
