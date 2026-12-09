import type { Guide } from "./types";

/** How guide articles are read. Today: memory.ts (seed.ts). Later: a database or CMS (ADR 0003). */
export interface GuideRepository {
  listGuides(): Promise<Guide[]>;
  findGuide(slug: string): Promise<Guide | null>;
}
