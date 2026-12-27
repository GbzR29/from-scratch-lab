// Root layout of the Portuguese pages (the document itself: components/site/RootShell).

import type { ReactNode } from "react";
import { RootShell, rootMetadata } from "@/components/site/RootShell";

export const metadata = rootMetadata("pt");

export default function Layout({ children }: { children: ReactNode }) {
  return <RootShell lang="pt">{children}</RootShell>;
}
