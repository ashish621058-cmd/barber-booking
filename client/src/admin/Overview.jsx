// admin/Overview.jsx
import React, { useEffect, useState } from "react";
import { CalendarCheck, Clock, CheckCircle, XCircle, IndianRupee } from "lucide-react";
import { adminGetAnalytics, adminExportCsvUrl } from "../services/api";
import Loader from "../components/Loader";
import Button from "../components/Button";

const CARDS = [
  { key: "todayCount", label: "Today's Bookings", icon: CalendarCheck },
  { key: "upcomingCount", label: "Upcoming", icon: Clock },
  { key: "completedCount", label: "Completed", icon: CheckCircle },
  { key: "cancelledCount", label: "Cancelled", icon: XCircle },
];

export default function Overview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminGetAnalytics().then(setData).catch(() => {});
  }, []);

  if (!data) return <Loader label="Loading analytics..." />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl uppercase tracking-wide text-cream">Overview</h1>
        <a href={adminExportCsvUrl()} target="_blank" rel="noreferrer">
          <Button variant="outline">Export CSV</Button>
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.key} className="rounded-lg border border-line bg-panel p-5">
              <Icon className="mb-3 h-5 w-5 text-brass" />
              <p className="text-2xl font-semibold text-cream">{data[c.key]}</p>
              <p className="text-sm text-clay">{c.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-panel p-5">
          <p className="flex items-center gap-2 text-sm text-clay">
            <IndianRupee className="h-4 w-4 text-brass" /> Revenue from completed bookings
          </p>
          <p className="mt-2 text-3xl font-semibold text-brass">₹{data.totalRevenue}</p>
        </div>
        <div className="rounded-lg border border-line bg-panel p-5">
          <p className="mb-3 text-sm text-clay">Bookings by service</p>
          <div className="space-y-2">
            {Object.entries(data.bookingsByService || {}).map(([name, count]) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-cream">{name}</span>
                <span className="text-brass">{count}</span>
              </div>
            ))}
            {Object.keys(data.bookingsByService || {}).length === 0 && (
              <p className="text-sm text-clay/60">No bookings yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
