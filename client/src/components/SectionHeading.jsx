// components/SectionHeading.jsx
import React from "react";

/**
 * Signature structural device for the site: a brass tally mark + eyebrow label,
 * styled like a barber's appointment book ledger line rather than decorative numbering.
 */
export default function SectionHeading({ mark, eyebrow, title, subtitle, align = "left" }) {
  return (
    <div className={align === "center" ? "text-center" : "text-left"}>
      <div
        className={`mb-3 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}
      >
        <span className="font-mono text-xs tracking-widest2 text-brass">{mark}</span>
        <span className="h-px w-10 bg-brass/40" />
        <span className="font-mono text-xs uppercase tracking-widest2 text-clay">{eyebrow}</span>
      </div>
      <h2 className="font-display text-4xl uppercase tracking-wide text-cream sm:text-5xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 max-w-xl text-clay">{subtitle}</p>}
    </div>
  );
}
