// admin/BlockSlotPanel.jsx
import React, { useState } from "react";
import toast from "react-hot-toast";
import { adminBlockSlot } from "../services/api";
import Button from "../components/Button";

export default function BlockSlotPanel() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(30);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!date || !time) return toast.error("Pick a date and time.");
    setSaving(true);
    try {
      await adminBlockSlot({ date, time, duration: Number(duration), reason });
      toast.success("Slot blocked. Customers won't be able to book it.");
      setReason("");
    } catch (err) {
      toast.error(err.message || "Could not block slot.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="mb-2 font-display text-2xl uppercase tracking-wide text-cream">Block a Time Slot</h1>
      <p className="mb-6 text-sm text-clay">
        Use this for lunch breaks, personal appointments, or any time customers shouldn't be able to book.
      </p>

      <form onSubmit={handleSubmit} className="max-w-md space-y-4 rounded-lg border border-line bg-panel p-6">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-clay">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-clay">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-clay">Duration (minutes)</label>
          <input
            type="number"
            min={10}
            step={10}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-clay">Reason (optional)</label>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Lunch break"
            className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
          />
        </div>

        <Button type="submit" className="w-full" loading={saving}>
          Block This Slot
        </Button>
      </form>
    </div>
  );
}
