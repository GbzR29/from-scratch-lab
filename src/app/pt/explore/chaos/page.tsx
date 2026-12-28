// /pt/explore/chaos: the full-screen chaos experience (src/lib/explore/routes.tsx)

import { chaosMetadata, ChaosRoute } from "@/lib/explore/routes";

export const metadata = chaosMetadata("pt");

export default function ChaosPage() {
  return ChaosRoute("pt");
}
