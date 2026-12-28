// ── POST /api/report ──────────────────────────────────────────────────────────
// Turns the "report an error" form into a GitHub issue. Needs, in the
// environment (Vercel, or .env.local):
//   GITHUB_REPORT_TOKEN  a fine-grained token with only "Issues: write" on one repository
//   GITHUB_REPORT_REPO   optional, "owner/name"; the site's own repository by default
// Without a token it answers 503 and the form offers GitHub's own page instead.

import { makeLimiter } from "@/lib/report/limit";
import { parseReport, toIssue } from "@/lib/report/write";

const MAX_BODY = 20_000;
const allowed = makeLimiter({ perAddress: 5, overall: 40, windowMs: 10 * 60_000 });

const answer = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

export async function POST(request: Request) {
  // Only this site's own pages: a browser always sends Origin with a POST
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return answer(403, "origin");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return answer(413, "size");
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return answer(400, "invalid"); }
  const report = parseReport(data);
  if (!report) return answer(400, "invalid");
  if (report.trap) return answer(200);            // a program: let it think it worked

  const token = process.env.GITHUB_REPORT_TOKEN;
  if (!token) return answer(503, "unavailable");
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowed(address)) return answer(429, "limit");

  try {
    const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPORT_REPO || "GbzR29/from-scratch-lab"}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "report-form",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({ ...toIssue(report), labels: ["bug"] }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return answer(200);
    console.error(`report: GitHub answered ${res.status}`);
  } catch (e) {
    console.error(`report: ${(e as Error).name}`);
  }
  return answer(502, "github");
}
