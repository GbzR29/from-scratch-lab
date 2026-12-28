// ── "Report an error": the form's route, with GitHub replaced by a stub ───────

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { POST } from "@/app/api/report/route";
import { pagePath } from "@/lib/report/issue";
import { makeLimiter } from "@/lib/report/limit";
import { fence, parseReport, toIssue } from "@/lib/report/write";

const good = {
  place: "C++/pointers", title: "Ponteiros (C/C++)", path: "/pt/C%2B%2B/pointers?x=1#aritmetica", section: "Aritmética",
  wrong: "O segundo exemplo não compila.", right: "", browser: "", lang: "pt", trap: "",
};
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new Request("https://www.fromscratchlab.com/api/report", {
    method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { origin: "https://www.fromscratchlab.com", host: "www.fromscratchlab.com", "x-forwarded-for": crypto.randomUUID(), ...headers },
  }));

const realFetch = globalThis.fetch, realError = console.error;
let calls: { url: string; init: RequestInit }[] = [], reply = 201;
beforeEach(() => {
  calls = []; reply = 201;
  process.env.GITHUB_REPORT_TOKEN = "secret-token";
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init: init! }); return new Response("{}", { status: reply }); };
  console.error = () => {};
});
afterEach(() => { globalThis.fetch = realFetch; console.error = realError; delete process.env.GITHUB_REPORT_TOKEN; });

test("a report becomes one issue", async () => {
  const res = await post(good);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.github.com/repos/GbzR29/from-scratch-lab/issues");
  const { title, body } = JSON.parse(String(calls[0].init.body));
  assert.equal(title, "C++/pointers: O segundo exemplo não compila.");
  for (const part of ["https://www.fromscratchlab.com/pt/C%2B%2B/pointers?x=1#aritmetica", "Aritmética", good.wrong]) assert.ok(body.includes(part), part);
});

test("other sites, programs and broken requests send nothing", async () => {
  assert.equal((await post(good, { origin: "https://elsewhere.example" })).status, 403);
  assert.equal((await post({ ...good, trap: "buy now" })).status, 200);
  assert.equal((await post("{")).status, 400);
  assert.equal((await post({ ...good, wrong: "  " })).status, 400);
  assert.equal((await post({ ...good, path: "//evil.example" })).status, 400);
  assert.equal((await post("x".repeat(30_000))).status, 413);
  assert.equal(calls.length, 0);
});

test("failures are told apart and never show the token", async () => {
  reply = 401;
  const refused = await post(good);
  assert.equal(refused.status, 502);
  assert.doesNotMatch(await refused.text(), /secret/);
  delete process.env.GITHUB_REPORT_TOKEN;
  assert.equal((await post(good)).status, 503);
});

test("one address may send five in ten minutes", async () => {
  const from = { "x-forwarded-for": "203.0.113.7" };
  for (let i = 0; i < 5; i++) assert.equal((await post(good, from)).status, 200);
  assert.equal((await post(good, from)).status, 429);
  const may = makeLimiter({ perAddress: 1, overall: 2, windowMs: 1000 });
  assert.deepEqual([may("a", 0), may("a", 500), may("b", 500), may("c", 500), may("a", 1100)], [true, false, true, false, true]);
});

test("what a stranger writes stays text", () => {
  const { title, body } = toIssue(parseReport({ ...good, title: "a `b`\n# c", wrong: "```\n@someone ![x](https://evil.example)\n````\n" + "y".repeat(200) })!);
  assert.ok(title.length < 90 && !title.includes("\n"));
  assert.ok(body.includes("`a b # c`"));
  assert.ok(body.includes("`````text\n```\n@someone"), "the fence must be longer than the ones inside");
  assert.equal(fence("plain"), "```text\nplain\n```");
});

test("the address keeps a figure's settings and drops tracking", () => {
  assert.equal(pagePath("https://www.fromscratchlab.com/pt/simulators/matrix-basis?utm_source=x&matrix=a1_b1&fbclid=y#old", "new"), "/pt/simulators/matrix-basis?matrix=a1_b1#new");
});
