// Tailwind class lists shared by many components, so the same pattern is written once.
// Combine or override them with cn() from lib/utils (it resolves conflicting utilities).
// Keep these as plain string literals: Tailwind finds class names by scanning the source.

/** Centred page column with side gutters. */
export const container = "mx-auto w-full max-w-site px-gutter";

/** Narrow reading column (articles, FAQ, error pages), instead of `container`. */
export const narrowContainer = "mx-auto w-full max-w-[820px] px-gutter";

/** Vertical rhythm of a page section. */
export const section = "py-[clamp(56px,8vw,104px)]";

/** Section that directly follows the page title (less space on top). Use together with `section`. */
export const sectionTight = "pt-[clamp(24px,4vw,48px)]";

/** Page title block at the top of inner pages. */
export const pageHero = "pt-[clamp(32px,5vw,64px)] pb-2";

/** Small gold label above a heading. */
export const eyebrow = "mb-[0.6em] text-[0.75rem] font-semibold tracking-[0.16em] text-gold uppercase";

/** Intro paragraph under a heading. */
export const lead = "max-w-[60ch] text-[clamp(1.05rem,1.6vw,1.2rem)] text-ink-muted";

/** Text link with a gold underline and an arrow. */
export const linkArrow = "border-b border-gold pb-0.5 font-medium whitespace-nowrap no-underline after:content-['_→']";

/** Heading row with a link on the right. */
export const sectionHead = "mb-8 flex flex-wrap items-end justify-between gap-4 [&_h2]:m-0";

/** Row of buttons. */
export const ctaRow = "my-[1.5em] flex flex-wrap gap-3";

/** A button inside `ctaRow` that takes the full width on phones. */
export const ctaRowBtn = "max-sm:flex-[1_1_100%]";

/** Pill link (categories, sizes, related pages). */
export const chip =
  "flex-none rounded-full border border-line bg-surface px-4 py-[9px] text-[0.92rem] no-underline hover:border-gold-soft";

/** Selected pill. */
export const chipActive = "border-ink bg-ink text-white hover:border-ink";

/** Scrollable row of pills. */
export const chips = "flex gap-2.5 overflow-x-auto pb-1.5 [scrollbar-width:thin]";

/** Small uppercase line with the reading time or date of a guide. */
export const guideMeta = "m-0 text-[0.8rem] tracking-[0.06em] text-ink-muted uppercase";

/** Bordered surface used for cards and boxes. */
export const card = "rounded-card border border-line bg-surface";

/** Four or two column product grid. */
export const productGrid = "grid grid-cols-4 gap-5 max-lg:grid-cols-3 max-sm:grid-cols-2 max-sm:gap-3";

/** Three column guide grid. */
export const guideGrid = "grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-4";

/** Shaded box with a heading, a line of text and a button on the right. */
export const noteBox =
  "mt-12 grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 rounded-card bg-tint p-7 max-sm:grid-cols-1";

/** Uppercase label in small headings (footer, table of contents, client strip). */
export const smallCaps = "font-sans text-[0.78rem] leading-[normal] font-semibold tracking-[0.14em] uppercase";

/** Numbered label ("01", "02") above or beside a short heading. */
export const num = "font-sans text-[0.85rem] leading-[normal] font-medium tracking-[0.1em] text-gold";

/**
 * Button look, used by components/ui/button.tsx. Kept here as plain strings so client components
 * (error pages) can use them without shipping cva and tailwind-merge to the browser.
 */
export const buttonStyles = {
  base: "inline-flex cursor-pointer items-center justify-center gap-[0.5em] rounded-full border border-ink font-sans font-medium whitespace-nowrap no-underline transition-[transform,background] duration-150 ease-[ease] hover:-translate-y-px",
  variant: {
    default: "bg-ink text-white hover:bg-[#3a332b]",
    ghost: "bg-transparent text-ink hover:bg-tint",
    light: "border-white bg-white text-ink hover:bg-tint",
    outlineLight: "border-[#ffffff88] bg-transparent text-white hover:bg-[#ffffff1a]",
  },
  size: {
    // Font size and line height together: cn() drops a line height that comes before a font size.
    default: "min-h-12 px-[1.4em] text-[1rem]/[normal]",
    sm: "min-h-10 px-[1.1em] text-[0.92rem]/[normal]",
  },
} as const;

/** Photo frame with the site's arched top. */
export const archTop = "rounded-t-[200px] rounded-b-card";
