// Stand-in for the "server-only" package under Vitest. The real package throws when imported
// outside a React Server Components build, which is exactly what a unit test is.
export {};
