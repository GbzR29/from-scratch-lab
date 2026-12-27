// app/pt/simulators/[id]/page.tsx
// /pt/simulators/<id> (see app/simulators/[id]/page.tsx).

import { SimulatorRoute, simulatorPageMetadata, type SimulatorProps } from "@/lib/simulators/routes";

export const generateMetadata = (props: SimulatorProps) => simulatorPageMetadata(props, "pt");

export default function PtSimulatorPage(props: SimulatorProps) {
  return SimulatorRoute(props, "pt");
}
