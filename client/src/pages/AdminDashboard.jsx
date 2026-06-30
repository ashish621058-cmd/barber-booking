// pages/AdminDashboard.jsx
import React, { useState } from "react";
import AdminLayout from "../admin/AdminLayout";
import Overview from "../admin/Overview";
import BookingsPanel from "../admin/BookingsPanel";
import BlockSlotPanel from "../admin/BlockSlotPanel";
import ServicesPanel from "../admin/ServicesPanel";
import SettingsPanel from "../admin/SettingsPanel";

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");

  return (
    <AdminLayout active={tab} onChange={setTab}>
      {tab === "overview" && <Overview />}
      {tab === "bookings" && <BookingsPanel />}
      {tab === "block" && <BlockSlotPanel />}
      {tab === "services" && <ServicesPanel />}
      {tab === "settings" && <SettingsPanel />}
    </AdminLayout>
  );
}
