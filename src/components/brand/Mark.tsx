// src/components/brand/Mark.tsx
// The From Scratch Lab mark: three stacked layers in the brand orange, one built
// on the other. `accent` is for the link-preview images, which cannot read CSS
// variables. The browser icons (src/app/icon.*) are the same drawing.

export function Mark({ size = 40, title, accent = "var(--brand-accent, #f95621)" }: { size?: number; title?: string; accent?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill={accent}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ display: "block", flex: "none" }}
    >
      <path d="M1 12 20 2l19 10-19 10zM1 20l5.5-3 13.5 7.2L33.5 17l5.5 3-19 10zM1 28l5.5-3 13.5 7.2L33.5 25l5.5 3-19 10z" />
    </svg>
  );
}
