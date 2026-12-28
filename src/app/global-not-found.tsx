// Addresses that match no route at all. With two root layouts there is no single
// one to wrap this page, so it brings its own document. On a /pt address the
// LanguageProvider switches the words and the lang attribute to Portuguese.

import { RootShell, rootMetadata } from "@/components/site/RootShell";
import NotFoundPage from "@/components/site/NotFoundPage";

export const metadata = rootMetadata("en");

export default function GlobalNotFound() {
  return <RootShell lang="en" builtInEnglish><NotFoundPage /></RootShell>;
}
