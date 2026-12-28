"use client";

// ── Report an error ───────────────────────────────────────────────────────────
// Opens a GitHub issue with the page already filled in (lib/reportIssue.ts).
// Issues need an account there, so `withContact` adds the author's contact
// section for readers without one. The text lives here: lessons and simulators
// share it.

import { Flag } from "lucide-react";
import { LINKS } from "@/components/nav/links";
import { pageAddress, reportHref, type Report } from "@/lib/reportIssue";

const TEXT = {
  en: { report: "Report an error", hint: "Opens an issue on GitHub with this page filled in", noAccount: "no GitHub account?" },
  pt: { report: "Reportar um erro", hint: "Abre uma issue no GitHub com esta página preenchida", noAccount: "sem conta no GitHub?" },
};

const LINK = "underline-offset-4 hover:text-[var(--primary)] hover:underline";

export function ReportLink({ report, withContact = false, className = "" }: { report: Report; withContact?: boolean; className?: string }) {
  const w = TEXT[report.lang];
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[var(--text-muted)] ${className}`}>
      <a
        href={reportHref(report)}
        // The address bar knows more than the page does: a figure's shared settings
        onClick={(e) => { e.currentTarget.href = reportHref({ ...report, url: pageAddress(window.location.href, report.section?.id) }); }}
        target="_blank"
        rel="noopener noreferrer"
        title={w.hint}
        className={`inline-flex items-center gap-1.5 ${LINK}`}
      >
        <Flag size={13} aria-hidden="true" />
        {w.report}
      </a>
      {withContact && (
        <a href={LINKS.contact[report.lang]} target="_blank" rel="noopener noreferrer" className={`opacity-80 ${LINK}`}>{w.noAccount}</a>
      )}
    </p>
  );
}
