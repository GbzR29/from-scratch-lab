// app/pt/simulators/[id]/page.tsx
// /pt/simulators/<id> (see app/simulators/[id]/page.tsx).

import { SimulatorRoute, simulatorPageMetadata, simulatorParams, type SimulatorProps } from "@/lib/simulators/routes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = simulatorParams;
export const dynamicParams = false;
export const generateMetadata = (props: SimulatorProps) => simulatorPageMetadata(props, "pt");

export default function PtSimulatorPage(props: SimulatorProps) {
  return SimulatorRoute(props, "pt");
}
