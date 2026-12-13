import React, { useState } from "react";
import { C } from "../theme.js";
import { HangTag } from "../components/HangTag.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { TshirtSVG } from "../components/TshirtSVG.jsx";
import { COUPLE_BUNDLES, SIZES } from "../data/products.js";

function CoupleBundleCard({ bundle, onAddToCart, onCustomize }) {
  const [view, setView] = useState("together"); // together | his | hers
  const [hisSize, setHisSize] = useState("M");
  const [herSize, setHerSize] = useState("S");

  return (
    <div className="rounded-lg overflow-hidden" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
      <div className="flex items-center justify-center gap-6 py-8 relative" style={{ backgroundColor: C.creamDeep }}>
        <div className="absolute top-3 left-3"><HangTag tone="olive">Bundle</HangTag></div>
        {(view === "together" || view === "his") && (
          <div className="text-center">
            <TshirtSVG color={bundle.hisColor.hex} className="w-28 h-32" />
            <p className="f-mono text-[10px] uppercase mt-1" style={{ color: C.inkFade }}>His</p>
          </div>
        )}
        {(view === "together" || view === "hers") && (
          <div className="text-center">
            <TshirtSVG color={bundle.herColor.hex} className="w-28 h-32" />
            <p className="f-mono text-[10px] uppercase mt-1" style={{ color: C.inkFade }}>Hers</p>
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="f-display text-lg font-600" style={{ color: C.ink }}>{bundle.name}</h3>
          <span className="f-mono text-sm" style={{ color: C.oliveDeep }}>${bundle.price}</span>
        </div>
        <p className="f-body text-xs mt-1" style={{ color: C.inkFade }}>{bundle.tagline}</p>

        <div className="flex gap-1.5 mt-4 f-mono text-[11px] uppercase">
          {["together", "his", "hers"].map((v) => (
            <button key={v} onClick={() => setView(v)} className="px-3 py-1 rounded-sm focus-ring" style={{ backgroundColor: view === v ? C.ink : "transparent", color: view === v ? C.paper : C.ink, border: `1px solid ${C.ink}` }}>
              {v === "together" ? "Preview together" : v}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div>
            <label className="f-mono text-[10px] uppercase block mb-1" style={{ color: C.inkFade }}>His size</label>
            <select value={hisSize} onChange={(e) => setHisSize(e.target.value)} className="w-full f-body text-sm rounded-sm px-2 py-1.5 focus-ring" style={{ border: `1px solid ${C.line}` }}>
              {SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="f-mono text-[10px] uppercase block mb-1" style={{ color: C.inkFade }}>Her size</label>
            <select value={herSize} onChange={(e) => setHerSize(e.target.value)} className="w-full f-body text-sm rounded-sm px-2 py-1.5 focus-ring" style={{ border: `1px solid ${C.line}` }}>
              {SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={() => onAddToCart({ id: bundle.id, name: bundle.name + " (Bundle)", price: bundle.price, color: bundle.hisColor, size: `His ${hisSize} / Her ${herSize}`, isBundle: true })}
            className="flex-1 f-body text-xs font-600 py-2 rounded-sm focus-ring" style={{ backgroundColor: C.ink, color: C.paper }}
          >
            Add Bundle to Cart
          </button>
          <button onClick={() => onCustomize({ name: bundle.name, style: "Crew Neck", price: bundle.price, colors: [bundle.hisColor] }, 0)} className="flex-1 f-body text-xs font-600 py-2 rounded-sm focus-ring" style={{ border: `1.5px solid ${C.olive}`, color: C.oliveDeep }}>
            Customize This
          </button>
        </div>
      </div>
    </div>
  );
}

export function CouplesPage({ onAddToCart, onCustomize }) {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
      <Reveal>
        <HangTag tone="cream">Catalog</HangTag>
        <h1 className="f-display text-4xl font-700 mt-3" style={{ color: C.ink }}>Couple's Sets</h1>
        <p className="f-body text-sm mt-2 max-w-xl" style={{ color: C.inkFade }}>Matching sets priced as a bundle. Toggle between them, or preview side by side, and size each shirt independently.</p>
      </Reveal>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10">
        {COUPLE_BUNDLES.map((b, i) => (
          <Reveal key={b.id} delay={(i % 2) * 100}>
            <CoupleBundleCard bundle={b} onAddToCart={onAddToCart} onCustomize={onCustomize} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export default CouplesPage;
