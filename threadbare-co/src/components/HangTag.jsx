import React from "react";
import { C } from "../theme.js";

export function HangTag({ children, tone = "ink", size = "sm", className = "" }) {
  const bg = tone === "olive" ? C.olive : tone === "cream" ? C.paper : C.ink;
  const fg = tone === "cream" ? C.ink : C.paper;
  const pad = size === "lg" ? "px-4 py-2 text-sm" : "px-2.5 py-1 text-[11px]";
  return (
    <span
      className={`f-mono inline-flex items-center gap-1.5 rounded-sm uppercase tracking-wider ${pad} ${className}`}
      style={{ backgroundColor: bg, color: fg, border: tone === "cream" ? `1px solid ${C.line}` : "none" }}
    >
      <span
        className="rounded-full flex-shrink-0"
        style={{ width: 5, height: 5, backgroundColor: fg, opacity: 0.45 }}
      />
      {children}
    </span>
  );
}

export default HangTag;
