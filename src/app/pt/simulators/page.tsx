// app/pt/simulators/page.tsx
// /pt/simulators (see app/simulators/page.tsx).

import { SimulatorsRoute, simulatorsPageMetadata } from "@/lib/simulators/routes";

export const metadata = simulatorsPageMetadata("pt");

export default function PtSimulatorsPage() {
  return SimulatorsRoute("pt");
}
