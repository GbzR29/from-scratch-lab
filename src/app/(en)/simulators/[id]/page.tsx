// app/simulators/[id]/page.tsx
// /simulators/<id>: one simulator, with the lesson behind it; an unknown id is a 404.
// Shared with /pt/simulators/<id> (src/lib/simulators/routes.tsx).

import { SimulatorRoute, simulatorPageMetadata, simulatorParams, type SimulatorProps } from "@/lib/simulators/routes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = simulatorParams;
export const dynamicParams = false;
export const generateMetadata = (props: SimulatorProps) => simulatorPageMetadata(props, "en");

export default function SimulatorPage(props: SimulatorProps) {
  return SimulatorRoute(props, "en");
}
