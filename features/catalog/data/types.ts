// Domain types of the catalog. Shared by every implementation of CatalogRepository.
export type Shape = "round" | "square" | "tall" | "flask" | "rollon" | "diffuser" | "atomizer" | "cap" | "box";

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  /** Page heading and search title: the words buyers type into Google, e.g. "Botol Spray Parfum Drat". */
  title: string;
  shape: Shape;
};

/** Closure as written in the catalog: drat/ulir/putar = screw, easy pump/semi press, crimp/press, roll on. */
export type Closure = "screw" | "easy-pump" | "crimp" | "roll-on" | "screw-or-semi-press" | "ask";

export type Product = {
  slug: string;
  name: string;
  /** The model name exactly as printed in the client's catalog, so buyers can quote it on WhatsApp. */
  code: string;
  category: string;
  closure: Closure;
  badge?: "New" | "Pre-order";
  shape: Shape;
  glass: string; // tint used by the placeholder illustration (only shown if a photo is missing)
  cap: string;
  sizes: string[];
  material: string;
  neck: string;
  moq: string;
  finishes: string[];
  summary: string;
  featured?: boolean;
};
