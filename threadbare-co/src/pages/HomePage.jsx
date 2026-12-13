import React, { useEffect, useState } from "react";
import { ArrowRight, ShirtIcon, Type as TypeIcon, Package, Star, ChevronRight } from "lucide-react";
import { C } from "../theme.js";
import { HangTag } from "../components/HangTag.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { TshirtSVG } from "../components/TshirtSVG.jsx";
import { HERO_IMAGE } from "../lib/stockImages.js";
import { MENS_COLORS, WOMENS_COLORS, TESTIMONIALS, SAMPLE_TEES } from "../data/products.js";

export function HomePage({ setPage, goCustomize }) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [publicReviews, setPublicReviews] = useState(TESTIMONIALS);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const heroShirts = [MENS_COLORS[0], WOMENS_COLORS[0], MENS_COLORS[1], WOMENS_COLORS[2]];
  useEffect(() => {
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % heroShirts.length), 2600);
    return () => clearInterval(t);
  }, []);

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewText.trim() || !reviewName.trim()) return;
    setPublicReviews((r) => [{ name: reviewName, quote: reviewText, rating: reviewRating }, ...r]);
    setReviewText("");
    setReviewName("");
    setReviewRating(5);
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div>
 {/* HERO */}
{/* HERO */}
<section className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-20 min-h-[650px] overflow-hidden">

  {/* SINGLE BACKGROUND IMAGE */}
  <div className="absolute inset-0 z-0 pointer-events-none">
    <img
      src={HERO_IMAGE}
      alt="OWNLY fashion collection"
      className="absolute right-0 top-0 w-[55%] h-full object-cover"
      style={{
        opacity: 1,
        objectPosition: "center",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 35%, black 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 35%, black 100%)",
      }}
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  </div>

  {/* HERO CONTENT */}
  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 items-center min-h-[580px]">

    {/* LEFT TEXT */}
    <div className="fade-up">

      <HangTag tone="cream">
        Printed to order · Small batches
      </HangTag>

      <h1
        className="f-display text-5xl sm:text-6xl font-700
                   leading-[1.05] mt-5"
        style={{ color: C.ink }}
      >
        Your style.
        <br />
        Your terms.
      </h1>

      <p
        className="f-body text-base mt-5 max-w-md"
        style={{ color: C.inkFade }}
      >
        Pick a blank, drop in your art, or start from a finished
        design. We screen-print and ship every order ourselves —
        no dropshipping, no guesswork.
      </p>

      {/* BUTTONS */}
      <div className="flex flex-wrap gap-3 mt-8">

        <button
          onClick={goCustomize}
          className="f-body text-sm font-600 px-6 py-3
                     rounded-sm flex items-center gap-2
                     transition-transform hover:-translate-y-0.5
                     focus-ring"
          style={{
            backgroundColor: C.ink,
            color: C.paper,
          }}
        >
          Design Your Own
          <ArrowRight size={16} />
        </button>

        <button
          onClick={() => setPage("mens")}
          className="f-body text-sm font-600 px-6 py-3
                     rounded-sm transition-transform
                     hover:-translate-y-0.5 focus-ring"
          style={{
            border: `1.5px solid ${C.ink}`,
            color: C.ink,
            backgroundColor: "rgba(255,255,255,0.7)",
          }}
        >
          Browse Catalog
        </button>

      </div>
    </div>

    {/* EMPTY RIGHT COLUMN */}
    <div></div>

  </div>
</section>
      <hr className="stitch-divider max-w-7xl mx-auto" />

      {/* SAMPLE T-SHIRTS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <Reveal>
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="f-mono text-xs uppercase mb-1" style={{ color: C.olive }}>New Arrivals</p>
              <h2 className="f-display text-3xl font-700" style={{ color: C.ink }}>Shop the Collection</h2>
            </div>
            <button onClick={() => setPage("mens")} className="f-body text-sm flex items-center gap-1 focus-ring" style={{ color: C.olive }}>
              View all <ChevronRight size={16} />
            </button>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {SAMPLE_TEES.map((t, i) => (
            <Reveal key={t.id} delay={i * 80}>
              <div className="group rounded-lg overflow-hidden cursor-pointer hover:-translate-y-1 transition-transform" style={{ border: `1.5px solid ${C.line}`, backgroundColor: C.paper }} onClick={() => setPage("mens")}>
                <div className="h-44 flex items-center justify-center" style={{ backgroundColor: C.creamDeep }}>
                  <TshirtSVG color={t.color.hex} className="w-28 h-32 group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="f-body text-sm font-600" style={{ color: C.ink }}>{t.name}</span>
                    <span className="f-mono text-xs" style={{ color: C.oliveDeep }}>₹{(t.price * 84).toLocaleString("en-IN")}</span>
                  </div>
                  <HangTag tone="olive">{t.tag}</HangTag>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="text-center mt-8">
          <button onClick={() => setPage("mens")} className="f-body text-sm font-600 px-8 py-3 rounded-sm focus-ring inline-flex items-center gap-2" style={{ border: `1.5px solid ${C.olive}`, color: C.oliveDeep }}>
            View More <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <hr className="stitch-divider max-w-7xl mx-auto" />

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <Reveal>
          <p className="f-mono text-xs uppercase mb-2" style={{ color: C.olive }}>The Process</p>
          <h2 className="f-display text-3xl font-700 mb-10" style={{ color: C.ink }}>How it works</h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { step: "Choose", desc: "Start with a blank tee, a finished design, or a couple's bundle.", icon: <ShirtIcon size={20} /> },
            { step: "Customize", desc: "Upload art, add text, and arrange it live on the 2D mockup.", icon: <TypeIcon size={20} /> },
            { step: "Order", desc: "We print, pack, and ship — usually within 4 business days.", icon: <Package size={20} /> },
          ].map((s, i) => (
            <Reveal key={s.step} delay={i * 120}>
              <div className="p-6 rounded-lg h-full" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
                <div className="w-10 h-10 rounded-sm flex items-center justify-center mb-4" style={{ backgroundColor: C.creamDeep, color: C.oliveDeep }}>{s.icon}</div>
                <h3 className="f-display text-lg font-600 mb-1" style={{ color: C.ink }}>{s.step}</h3>
                <p className="f-body text-sm" style={{ color: C.inkFade }}>{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <Reveal>
          <p className="f-mono text-xs uppercase mb-2" style={{ color: C.olive }}>Collections</p>
          <h2 className="f-display text-3xl font-700 mb-8" style={{ color: C.ink }}>Shop by category</h2>
        </Reveal>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { page: "mens", label: "Men's", colors: [MENS_COLORS[0], MENS_COLORS[1]], bg: C.inkSoft, fg: C.paper },
            { page: "womens", label: "Women's", colors: [WOMENS_COLORS[0], WOMENS_COLORS[2]], bg: C.oliveDeep, fg: C.paper },
            { page: "accessories", label: "Accessories", colors: [], bg: C.creamDeep, fg: C.ink },
          ].map((cat, i) => (
            <Reveal key={cat.page} delay={i * 100}>
              <button onClick={() => setPage(cat.page)} className="relative group block w-full text-left rounded-lg overflow-hidden focus-ring" style={{ backgroundColor: cat.bg }}>
                <div className="h-44 flex items-center justify-center gap-1" style={{ backgroundColor: cat.bg }}>
                  {cat.colors.length ? cat.colors.map((c, j) => (
                    <TshirtSVG key={j} color={c.hex} className="w-24 h-28 group-hover:scale-105 transition-transform duration-500" />
                  )) : (
                    <span className="f-display text-4xl">👜</span>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between">
                  <span className="f-display text-lg font-600" style={{ color: cat.fg }}>{cat.label}</span>
                  <ArrowRight size={16} color={cat.fg} />
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      <hr className="stitch-divider max-w-7xl mx-auto" />

      {/* REVIEWS */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <Reveal>
          <p className="f-mono text-xs uppercase mb-2" style={{ color: C.olive }}>Reviews</p>
          <h2 className="f-display text-3xl font-700 mb-4" style={{ color: C.ink }}>What people say</h2>
        </Reveal>

        {/* Write a review */}
        <Reveal>
          <div className="rounded-lg p-5 mb-8" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
            <h3 className="f-display text-base font-600 mb-3" style={{ color: C.ink }}>Write a review</h3>
            <form onSubmit={handleReviewSubmit} className="flex flex-col gap-3">
              <div className="flex gap-3 flex-wrap">
                <div className="flex-1 min-w-40">
                  <label className="f-mono text-[11px] uppercase block mb-1" style={{ color: C.inkFade }}>Your Name</label>
                  <input value={reviewName} onChange={(e) => setReviewName(e.target.value)} className="w-full f-body text-sm px-3 py-2 rounded-sm focus-ring" style={{ border: `1px solid ${C.line}` }} placeholder="Priya R." />
                </div>
                <div>
                  <label className="f-mono text-[11px] uppercase block mb-1" style={{ color: C.inkFade }}>Rating</label>
                  <div className="flex gap-1 mt-1.5">
                    {[1,2,3,4,5].map(s => (
                      <button type="button" key={s} onClick={() => setReviewRating(s)}>
                        <Star size={20} color={C.rust} fill={s <= reviewRating ? C.rust : "none"} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="f-mono text-[11px] uppercase block mb-1" style={{ color: C.inkFade }}>Your Review</label>
                <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={3} className="w-full f-body text-sm px-3 py-2 rounded-sm focus-ring resize-none" style={{ border: `1px solid ${C.line}` }} placeholder="Tell us about your experience…" />
              </div>
              <div className="flex items-center gap-3">
                <button type="submit" className="f-body text-sm font-600 px-5 py-2 rounded-sm focus-ring" style={{ backgroundColor: C.olive, color: C.paper }}>Submit Review</button>
                {reviewSubmitted && <span className="f-body text-sm" style={{ color: C.oliveDeep }}>Thanks for your review! 🎉</span>}
              </div>
            </form>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {publicReviews.slice(0, 6).map((t, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="p-6 rounded-lg h-full flex flex-col" style={{ backgroundColor: C.paper, border: `1.5px solid ${C.line}` }}>
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={14} color={j < t.rating ? C.rust : C.line} fill={j < t.rating ? C.rust : "none"} />
                  ))}
                </div>
                <p className="f-body text-sm flex-1" style={{ color: C.inkSoft }}>"{t.quote}"</p>
                <p className="f-mono text-xs mt-4" style={{ color: C.inkFade }}>{t.name}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
