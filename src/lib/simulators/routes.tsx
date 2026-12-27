// src/lib/simulators/routes.tsx
// The server side of /simulators and /simulators/<id>, shared by the English
// tree (app/simulators/…) and the Portuguese one (app/pt/simulators/…).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import SimulatorsIndex from "@/components/simulators/SimulatorsIndex";
import SimulatorView from "@/components/simulators/SimulatorView";
import { decodeSegment, type UrlLang } from "@/lib/tracks/urls";
import { getSimulator, SIMULATORS } from "./catalog";
import { simulatorJsonLd, simulatorMetadata, simulatorsJsonLd, simulatorsMetadata } from "./seo";

export type SimulatorProps = { params: Promise<{ id: string }> };

/** The pages to build (generateStaticParams). */
export const simulatorParams = () => SIMULATORS.map(({ id }) => ({ id }));

export const simulatorsPageMetadata = (lang: UrlLang): Metadata => simulatorsMetadata(lang);

export function SimulatorsRoute(lang: UrlLang) {
  return (
    <>
      <JsonLd data={simulatorsJsonLd(lang)} />
      <SimulatorsIndex />
    </>
  );
}

export async function simulatorPageMetadata({ params }: SimulatorProps, lang: UrlLang): Promise<Metadata> {
  const sim = getSimulator(decodeSegment((await params).id));
  return sim ? simulatorMetadata(sim, lang) : {};
}

export async function SimulatorRoute({ params }: SimulatorProps, lang: UrlLang) {
  const sim = getSimulator(decodeSegment((await params).id));
  if (!sim) notFound();
  return (
    <>
      <JsonLd data={simulatorJsonLd(sim, lang)} />
      <SimulatorView id={sim.id} />
    </>
  );
}
