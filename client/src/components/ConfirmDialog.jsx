// components/ConfirmDialog.jsx
import React from "react";
import Button from "./Button";

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, danger = true }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-sm rounded-lg border border-line bg-panel p-6 shadow-2xl animate-fadeUp">
        <h3 className="font-display text-xl uppercase tracking-wide text-cream">{title}</h3>
        <p className="mt-2 text-sm text-clay">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
}
