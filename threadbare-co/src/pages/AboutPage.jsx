import React from "react";
import { C } from "../theme.js";
import { HangTag } from "../components/HangTag.jsx";
import { Reveal } from "../components/Reveal.jsx";

const PROCESS_STEPS = [
  { title: "Screen prep", desc: "Each design is burned onto a fine-mesh screen by hand." },
  { title: "Ink mixing", desc: "Plastisol inks are mixed in small batches to match exact Pantone refs." },
  { title: "Press & cure", desc: "Garments are printed flat and cured at 320°F for wash-fast color." },
  { title: "Quality check", desc: "Every piece is inspected for registration and stitch integrity." },
];

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
      <Reveal>
        <HangTag tone="cream">Est. in a garage, 2019</HangTag>
        <h1 className="f-display text-4xl sm:text-5xl font-700 mt-5 max-w-2xl" style={{ color: C.ink }}>
          We print shirts the way we'd want to wear them.
        </h1>
        <p className="f-body text-base mt-6 max-w-2xl" style={{ color: C.inkFade }}>
          Threadbare Co. started as two friends printing band merch on a borrowed press. Today we run our own floor —
          every order is cut, printed, and packed under one roof, because the only way to guarantee quality is to
          control the whole chain.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-14">
        <Reveal>
          <div className="p-6 rounded-lg h-full" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
            <h3 className="f-display text-lg font-600 mb-2" style={{ color: C.ink }}>Mission</h3>
            <p className="f-body text-sm" style={{ color: C.inkFade }}>Make custom apparel fast, affordable, and genuinely well-made — not a novelty print job.</p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div className="p-6 rounded-lg h-full" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
            <h3 className="f-display text-lg font-600 mb-2" style={{ color: C.ink }}>Material</h3>
            <p className="f-body text-sm" style={{ color: C.inkFade }}>220gsm combed ring-spun cotton, pre-shrunk, double-stitched hems. No paper-thin blanks.</p>
          </div>
        </Reveal>
        <Reveal delay={200}>
          <div className="p-6 rounded-lg h-full" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
            <h3 className="f-display text-lg font-600 mb-2" style={{ color: C.ink }}>Standard</h3>
            <p className="f-body text-sm" style={{ color: C.inkFade }}>Every batch is wash-tested in-house before it ever ships to a customer.</p>
          </div>
        </Reveal>
      </div>

      <hr className="stitch-divider mt-16" />

      <div className="mt-16">
        <Reveal>
          <p className="f-mono text-xs uppercase mb-2" style={{ color: C.olive }}>Behind the print</p>
          <h2 className="f-display text-3xl font-700 mb-10" style={{ color: C.ink }}>Our process, step by step</h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS_STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 100}>
              <div className="rounded-lg overflow-hidden" style={{ border: `1.5px solid ${C.line}` }}>
                <div className="h-36 flex items-center justify-center f-display text-4xl font-700" style={{ backgroundColor: C.creamDeep, color: C.oliveLight }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="p-4" style={{ backgroundColor: C.paper }}>
                  <h4 className="f-display text-sm font-600 mb-1" style={{ color: C.ink }}>{s.title}</h4>
                  <p className="f-body text-xs" style={{ color: C.inkFade }}>{s.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
