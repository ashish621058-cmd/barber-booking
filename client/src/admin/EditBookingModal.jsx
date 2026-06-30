// admin/EditBookingModal.jsx
import React, { useState } from "react";
import toast from "react-hot-toast";
import { adminUpdateBooking } from "../services/api";
import Button from "../components/Button";

export default function EditBookingModal({ booking, onClose, onSaved }) {
  const [date, setDate] = useState(booking.date);
  const [time, setTime] = useState(booking.time);
  const [status, setStatus] = useState(booking.status);
  const [notes, setNotes] = useState(booking.notes || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await adminUpdateBooking(booking.bookingId, { date, time, status, notes });
      toast.success("Booking updated.");
      onSaved();
    } catch (err) {
      toast.error(err.message || "Could not update booking.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-lg border border-line bg-panel p-6 animate-fadeUp">
        <h3 className="mb-4 font-display text-xl uppercase tracking-wide text-cream">
          Edit Booking — {booking.bookingId}
        </h3>

        <div className="space-y-4">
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
            <label className="mb-1 block text-xs text-clay">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
            >
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-clay">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={saving}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
