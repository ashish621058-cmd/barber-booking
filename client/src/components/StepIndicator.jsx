// components/StepIndicator.jsx
import React from "react";
import { Check } from "lucide-react";

const STEPS = ["Service", "Date", "Time", "Details", "Confirm"];

export default function StepIndicator({ currentStep }) {
  return (
    <div className="mb-10 flex items-center justify-between">
      {STEPS.map((label, i) => {
        const stepNum = i + 1;
        const isDone = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        return (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold transition ${
                  isDone
                    ? "border-brass bg-brass text-ink"
                    : isActive
                    ? "border-brass text-brass"
                    : "border-line text-clay/60"
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : stepNum}
              </div>
              <span
                className={`hidden text-xs sm:block ${
                  isActive ? "text-brass" : "text-clay/70"
                }`}
              >
                {label}
              </span>
            </div>
            {stepNum < STEPS.length && (
              <div
                className={`mx-1 h-px flex-1 ${isDone ? "bg-brass" : "bg-line"}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
