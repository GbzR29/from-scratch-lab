// The home page's sea at a wind speed (m/s): shared by the figure, which shows its
// wave height, and by its scene, which is loaded later.

import type { SeaState } from "@/components/lesson/figures/ocean/spectrum";

export const seaAt = (wind: number): SeaState => ({ wind, fetch: 120, gamma: 3.3, windDir: 30, spread: 6, short: 1.4 });
