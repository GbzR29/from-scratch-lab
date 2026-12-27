// src/lib/reference/index.ts
// Registry of API references, keyed by the same route segment as ALL_TRACKS.

import type { RefEntry, Reference } from "./types";
import { openGLReference } from "./opengl";
import { sdl3Reference } from "./sdl3";
import { trackHref } from "@/lib/tracks/urls";

const ALL_REFERENCES: Record<string, Reference> = {
  OpenGL: openGLReference,
  SDL3: sdl3Reference,
};

export function getReference(trackPath: string): Reference | undefined {
  return ALL_REFERENCES[trackPath];
}

/** The tracks that have a reference: the pages to build (generateStaticParams). */
export const referenceParams = () => Object.keys(ALL_REFERENCES).map((trackPath) => ({ trackPath }));

export const functionParams = () =>
  Object.entries(ALL_REFERENCES).flatMap(([trackPath, ref]) => ref.entries.map((e) => ({ trackPath, fn: e.name })));

const indexCache = new WeakMap<Reference, Map<string, RefEntry>>();

/** Name → entry lookup, built once per reference. */
export function referenceIndex(ref: Reference): Map<string, RefEntry> {
  let index = indexCache.get(ref);
  if (!index) {
    index = new Map(ref.entries.map((e) => [e.name, e]));
    indexCache.set(ref, index);
  }
  return index;
}

/** The family pages that list `name` among their members. */
export function familiesOf(ref: Reference, name: string): RefEntry[] {
  return ref.entries.filter((e) => e.family?.members.includes(name));
}

export function referenceHref(ref: Reference, name?: string): string {
  const base = `${trackHref(ref.trackPath)}/reference`;
  return name ? `${base}/${name}` : base;
}

export type { Reference, RefEntry, RefCategory, RefParam, Localized } from "./types";
export { loc, displayName, sinceVersion } from "./types";
