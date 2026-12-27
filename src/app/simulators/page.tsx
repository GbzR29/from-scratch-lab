// app/simulators/page.tsx
// /simulators: every lesson figure that also has a page of its own.
// Shared with /pt/simulators (src/lib/simulators/routes.tsx).

import { SimulatorsRoute, simulatorsPageMetadata } from "@/lib/simulators/routes";

export const metadata = simulatorsPageMetadata("en");

export default function SimulatorsPage() {
  return SimulatorsRoute("en");
}
