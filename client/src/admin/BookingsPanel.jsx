// admin/BookingsPanel.jsx
import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Search, Pencil, Trash2, CheckCircle, XCircle } from "lucide-react";
import { adminGetBookings, adminUpdateBooking, adminDeleteBooking } from "../services/api";
import { useDebounce } from "../hooks/useDebounce";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import Loader from "../components/Loader";
import ConfirmDialog from "../components/ConfirmDialog";
import EditBookingModal from "./EditBookingModal";

const TABS = [
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
    .getDate()
    .toString()
    .padStart(2, "0")}`;
}

export default function BookingsPanel() {
  const [tab, setTab] = useState("today");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const today = todayStr();

  async function load() {
    setLoading(true);
    try {
      const data = await adminGetBookings({ search: debouncedSearch || undefined });
      setBookings(data);
    } catch (err) {
      toast.error(err.message || "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const filtered = useMemo(() => {
    switch (tab) {
      case "today":
        return bookings.filter((b) => b.date === today && b.status !== "cancelled");
      case "upcoming":
        return bookings.filter((b) => b.date > today && b.status === "confirmed");
      case "completed":
        return bookings.filter((b) => b.status === "completed");
      case "cancelled":
        return bookings.filter((b) => b.status === "cancelled");
      default:
        return bookings.filter((b) => b.status !== "blocked");
    }
  }, [bookings, tab, today]);

  async function markComplete(b) {
    try {
      await adminUpdateBooking(b.bookingId, { status: "completed" });
      toast.success("Marked as completed.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function cancelBooking(b) {
    try {
      await adminUpdateBooking(b.bookingId, { status: "cancelled" });
      toast.success("Booking cancelled.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    try {
      await adminDeleteBooking(deleting.bookingId);
      toast.success("Booking deleted.");
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl uppercase tracking-wide text-cream">Bookings</h1>

      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`focus-ring shrink-0 rounded-md px-3 py-1.5 text-sm transition ${
                tab === t.key ? "bg-brass text-ink" : "bg-panel text-clay hover:text-cream"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-clay" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, ID..."
            className="focus-ring w-full rounded-md border border-line bg-panel py-2 pl-9 pr-3 text-sm text-cream placeholder:text-clay/50"
          />
        </div>
      </div>

      {loading ? (
        <Loader label="Loading bookings..." />
      ) : filtered.length === 0 ? (
        <p className="rounded-md border border-line bg-panel p-6 text-center text-sm text-clay">
          No bookings in this view.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-clay">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Date / Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((b) => (
                <tr key={b.bookingId} className="bg-ink/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-cream">{b.customerName}</p>
                    <p className="text-xs text-clay">{b.phone}</p>
                    <p className="font-mono text-xs text-clay/70">{b.bookingId}</p>
                  </td>
                  <td className="px-4 py-3 text-clay">{b.service?.name}</td>
                  <td className="px-4 py-3 text-clay">
                    {b.date} <br /> {b.time}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {b.status === "confirmed" && (
                        <button
                          title="Mark complete"
                          onClick={() => markComplete(b)}
                          className="focus-ring rounded p-1.5 text-clay hover:text-emerald-400"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}
                      {b.status === "confirmed" && (
                        <button
                          title="Cancel booking"
                          onClick={() => cancelBooking(b)}
                          className="focus-ring rounded p-1.5 text-clay hover:text-red-300"
                        >
                          <XCircle className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        title="Edit"
                        onClick={() => setEditing(b)}
                        className="focus-ring rounded p-1.5 text-clay hover:text-brass"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        title="Delete"
                        onClick={() => setDeleting(b)}
                        className="focus-ring rounded p-1.5 text-clay hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditBookingModal
          booking={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete booking?"
        message={`This permanently removes ${deleting?.bookingId} from bookings.json. This can't be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
