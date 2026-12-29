"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Readout, Row } from "@/components/lesson/kit/figure";

// ── What this figure shows ────────────────────────────────────────────────────
// Why n! = n · (n − 1)!. Every order of n − 1 cards is a row; the new card goes into
// each of its n places, and the row lists the n orders that come out.

const CARDS = ["A", "B", "C", "D"];
const COLORS: Record<string, string> = { A: C.blue, B: C.green, C: C.amber, D: C.red };

const insert = (order: string, card: string) => Array.from({ length: order.length + 1 }, (_, i) => order.slice(0, i) + card + order.slice(i));
/** Every order of the first n cards, each group of n coming from one order of n − 1. */
export const ordersOf = (n: number): string[] => (n === 0 ? [""] : ordersOf(n - 1).flatMap((o) => insert(o, CARDS[n - 1])));

export function InsertionFigure({ t }: { t?: TrackTranslations }) {
  const [n, setN] = useState(3);
  const card = CARDS[n - 1], rows = ordersOf(n - 1);
  return (
    <Figure
      title={tx(t, "figIns_title", "One more card: how many places?")}
      controls={
        <Row>
          <Btn onClick={() => setN(Math.max(2, n - 1))}>{tx(t, "figIns_less", "− 1 card")}</Btn>
          <Btn onClick={() => setN(Math.min(CARDS.length, n + 1))}>{tx(t, "figIns_more", "+ 1 card")}</Btn>
          <Readout color={COLORS[card]}>
            {`${rows.length} ${rows.length === 1 ? tx(t, "figIns_order", "order") : tx(t, "figIns_orders", "orders")} × ${n} ${tx(t, "figIns_places", "places")} = ${rows.length * n} = ${n}!`}
          </Readout>
        </Row>
      }
      note={tx(t, "figIns_note", "On the left, each order the cards had before. On the right, what it becomes when the new card, in a filled box, goes into each possible place: first, between two cards, or last. Every row has the same number of results and no order appears twice, so the total is a product.")}
    >
      <div className="p-4 flex flex-col gap-2 items-start mx-auto w-fit max-w-full">
        {rows.map((old) => (
          <div key={old} className="flex items-center gap-3">
            <Cards order={old} />
            <span aria-hidden="true" style={{ color: C.muted }}>→</span>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {insert(old, card).map((o) => <Cards key={o} order={o} fresh={card} />)}
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}

function Cards({ order, fresh }: { order: string; fresh?: string }) {
  return (
    <span className="inline-flex gap-0.5 font-mono text-[13px] font-semibold">
      {[...order].map((k) => (
        <span key={k} className="w-[20px] h-[26px] grid place-items-center rounded-sm border"
          style={k === fresh ? { background: COLORS[k], borderColor: COLORS[k], color: "#14151f" } : { borderColor: "var(--border)", color: COLORS[k] }}>{k}</span>
      ))}
    </span>
  );
}
