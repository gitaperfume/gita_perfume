/**
 * JSON for a <script type="application/ld+json"> tag. "<" is escaped so a value containing
 * "</script>" can never close the tag early (the JSON stays valid: < parses back to "<").
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
