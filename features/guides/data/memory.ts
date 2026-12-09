import type { GuideRepository } from "./repository";
import { guides } from "./seed";

/** Read-only guides from seed.ts. */
export const memoryGuides: GuideRepository = {
  async listGuides() {
    return guides;
  },
  async findGuide(slug) {
    return guides.find((g) => g.slug === slug) ?? null;
  },
};
