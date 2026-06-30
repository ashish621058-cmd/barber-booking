// components/ServiceCard.jsx
import React from "react";
import { Clock, IndianRupee } from "lucide-react";

export default function ServiceCard({ service, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(service)}
      className={`focus-ring group flex flex-col gap-3 rounded-lg border p-5 text-left transition ${
        selected
          ? "border-brass bg-brass/10 shadow-brass"
          : "border-line bg-panel hover:border-brass/50"
      }`}
    >
      <div className="flex items-start justify-between">
        <h3 className="font-display text-xl uppercase tracking-wide text-cream">
          {service.name}
        </h3>
        {selected && <span className="rounded-full bg-brass px-2 py-0.5 text-xs font-semibold text-ink">Selected</span>}
      </div>
      {service.description && (
        <p className="text-sm text-clay">{service.description}</p>
      )}
      <div className="mt-1 flex items-center gap-4 text-sm text-clay">
        <span className="flex items-center gap-1 text-brass">
          <IndianRupee className="h-3.5 w-3.5" />
          {service.price}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {service.duration} min
        </span>
      </div>
    </button>
  );
}
