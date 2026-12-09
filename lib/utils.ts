// Joins class names and resolves conflicting Tailwind utilities (the last one wins), as shadcn/ui expects.
// Use it in Server Components; client components use plain strings so the merger is not shipped to the browser.
export { cn } from "cn";
