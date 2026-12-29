"use client";

// ── One float of the buffer, down to its bits ────────────────────────────────

import { useState, type KeyboardEvent } from "react";
import { FIELDS } from "@/lib/gpu/pipeline";
import { readFloat, withBit, withFloat } from "@/lib/gpu/vertexFetch";
import type { GpuText } from "@/lib/explore/gpuText";

/** What bit `bit` of byte `b` (in memory order) is for, in a 32-bit float. */
const roleOf = (b: number, bit: number) => (b === 3 && bit === 7 ? "sign" : b === 3 || (b === 2 && bit === 7) ? "exponent" : "fraction");
const BITS = [7, 6, 5, 4, 3, 2, 1, 0];

export function FloatEditor({ bytes, k, point, text, onChange }: { bytes: Uint8Array; k: number; /** Decimal separator. */ point: string; text: GpuText; onChange: (bytes: Uint8Array) => void }) {
  const at = k * 4, value = readFloat(bytes, at);
  const [typed, setTyped] = useState<{ k: number; s: string } | null>(null);      // what is being written, not a number yet
  const [focus, setFocus] = useState(0);
  const shown = Number.isFinite(value) ? String(Number(value.toPrecision(6))).replace(".", point) : String(value);

  const type = (s: string) => {
    setTyped({ k, s });
    const x = Number(s.replace(",", "."));
    if (s.trim() && Number.isFinite(x)) onChange(withFloat(bytes, at, x));
  };
  // The 32 bits are one stop of the Tab key; the arrows walk among them
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(31, focus + by));
    setFocus(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next].focus();
  };

  return (
    <div className="gp-float">
      <label>
        <span>{text.float} {k}, {text.bytes} {at}–{at + 3} ({FIELDS[k % 6]}, {text.vertex} {Math.floor(k / 6)})</span>
        <input type="text" inputMode="text" spellCheck={false} aria-label={text.value} value={typed?.k === k ? typed.s : shown}
          onChange={(e) => type(e.target.value)} onBlur={() => setTyped(null)} />
      </label>
      <div className="gp-bits" role="group" aria-label={text.bitsOf} onKeyDown={keys}>
        {[0, 1, 2, 3].map((b) => (
          <div key={b}>
            <span>{at + b}</span><code>{bytes[at + b].toString(16).toUpperCase().padStart(2, "0")}</code>
            {BITS.map((bit, n) => {
              const on = (bytes[at + b] >> bit) & 1, role = roleOf(b, bit);
              return (
                <button key={bit} type="button" data-role={role} aria-pressed={!!on} tabIndex={focus === b * 8 + n ? 0 : -1} onFocus={() => setFocus(b * 8 + n)}
                  aria-label={`${text.bit.replace("{n}", String(bit)).replace("{b}", String(at + b))}, ${text[role]}`}
                  onClick={() => { setTyped(null); onChange(withBit(bytes, at + b, bit)); }}>{on}</button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="gp-roles"><span data-role="sign">{text.sign}</span><span data-role="exponent">{text.exponent}</span><span data-role="fraction">{text.fraction}</span></p>
      <p className="gp-note" role="status">{Number.isFinite(value) ? text.bitsNote : text.notNumber}</p>
    </div>
  );
}
