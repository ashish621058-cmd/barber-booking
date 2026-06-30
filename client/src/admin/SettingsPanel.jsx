// admin/SettingsPanel.jsx
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import { adminGetSettings, adminUpdateSettings, adminChangePassword } from "../services/api";
import Button from "../components/Button";
import Loader from "../components/Loader";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export default function SettingsPanel() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newHoliday, setNewHoliday] = useState("");
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    adminGetSettings().then(setSettings).catch((e) => toast.error(e.message));
  }, []);

  if (!settings) return <Loader label="Loading settings..." />;

  function updateShopField(field, value) {
    setSettings((prev) => ({ ...prev, [field]: value }));
  }

  function updateHours(day, field, value) {
    setSettings((prev) => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: { ...prev.workingHours[day], [field]: value },
      },
    }));
  }

  function addHoliday() {
    if (!newHoliday) return;
    if (settings.holidays.includes(newHoliday)) return toast.error("Already added.");
    setSettings((prev) => ({ ...prev, holidays: [...prev.holidays, newHoliday].sort() }));
    setNewHoliday("");
  }

  function removeHoliday(date) {
    setSettings((prev) => ({ ...prev, holidays: prev.holidays.filter((d) => d !== date) }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await adminUpdateSettings({
        shopName: settings.shopName,
        tagline: settings.tagline,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        address: settings.address,
        mapLink: settings.mapLink,
        about: settings.about,
        slotIntervalMinutes: Number(settings.slotIntervalMinutes),
        advanceBookingDays: Number(settings.advanceBookingDays),
        workingHours: settings.workingHours,
        holidays: settings.holidays,
      });
      toast.success("Settings saved.");
    } catch (err) {
      toast.error(err.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange(e) {
    e.preventDefault();
    setPwSaving(true);
    try {
      await adminChangePassword(pwCurrent, pwNew);
      toast.success("Password changed.");
      setPwCurrent("");
      setPwNew("");
    } catch (err) {
      toast.error(err.message || "Could not change password.");
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-6 font-display text-2xl uppercase tracking-wide text-cream">Shop Settings</h1>
        <div className="grid gap-4 rounded-lg border border-line bg-panel p-6 sm:grid-cols-2">
          <Field label="Shop Name">
            <input className={inputCls} value={settings.shopName} onChange={(e) => updateShopField("shopName", e.target.value)} />
          </Field>
          <Field label="Tagline">
            <input className={inputCls} value={settings.tagline} onChange={(e) => updateShopField("tagline", e.target.value)} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={settings.phone} onChange={(e) => updateShopField("phone", e.target.value)} />
          </Field>
          <Field label="WhatsApp number (with country code, no +)">
            <input className={inputCls} value={settings.whatsapp} onChange={(e) => updateShopField("whatsapp", e.target.value)} />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <input className={inputCls} value={settings.address} onChange={(e) => updateShopField("address", e.target.value)} />
          </Field>
          <Field label="Google Maps Link" className="sm:col-span-2">
            <input className={inputCls} value={settings.mapLink} onChange={(e) => updateShopField("mapLink", e.target.value)} />
          </Field>
          <Field label="About" className="sm:col-span-2">
            <textarea
              rows={3}
              className={inputCls}
              value={settings.about}
              onChange={(e) => updateShopField("about", e.target.value)}
            />
          </Field>
          <Field label="Slot Interval (minutes)">
            <input
              type="number"
              className={inputCls}
              value={settings.slotIntervalMinutes}
              onChange={(e) => updateShopField("slotIntervalMinutes", e.target.value)}
            />
          </Field>
          <Field label="Advance Booking Window (days)">
            <input
              type="number"
              className={inputCls}
              value={settings.advanceBookingDays}
              onChange={(e) => updateShopField("advanceBookingDays", e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div>
        <h2 className="mb-4 font-display text-xl uppercase tracking-wide text-cream">Working Hours</h2>
        <div className="divide-y divide-line rounded-lg border border-line bg-panel">
          {DAYS.map((day) => {
            const hrs = settings.workingHours[day];
            return (
              <div key={day} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <span className="w-24 shrink-0 capitalize text-cream">{day}</span>
                <label className="flex items-center gap-2 text-xs text-clay">
                  <input
                    type="checkbox"
                    checked={!hrs.closed}
                    onChange={(e) => updateHours(day, "closed", !e.target.checked)}
                  />
                  Open
                </label>
                {!hrs.closed && (
                  <>
                    <input
                      type="time"
                      value={hrs.open}
                      onChange={(e) => updateHours(day, "open", e.target.value)}
                      className="focus-ring rounded-md border border-line bg-ink px-2 py-1 text-sm text-cream"
                    />
                    <span className="text-clay">to</span>
                    <input
                      type="time"
                      value={hrs.close}
                      onChange={(e) => updateHours(day, "close", e.target.value)}
                      className="focus-ring rounded-md border border-line bg-ink px-2 py-1 text-sm text-cream"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="mb-4 font-display text-xl uppercase tracking-wide text-cream">Holidays</h2>
        <div className="rounded-lg border border-line bg-panel p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            <input
              type="date"
              value={newHoliday}
              onChange={(e) => setNewHoliday(e.target.value)}
              className="focus-ring rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
            />
            <Button variant="outline" onClick={addHoliday}>
              <Plus className="h-4 w-4" /> Add Holiday
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {settings.holidays.map((d) => (
              <span
                key={d}
                className="flex items-center gap-2 rounded-full border border-line bg-ink px-3 py-1 text-sm text-clay"
              >
                {d}
                <button onClick={() => removeHoliday(d)} className="text-clay hover:text-red-300">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
            {settings.holidays.length === 0 && <p className="text-sm text-clay/60">No holidays set.</p>}
          </div>
        </div>
      </div>

      <Button onClick={handleSave} loading={saving}>
        Save All Settings
      </Button>

      <div>
        <h2 className="mb-4 font-display text-xl uppercase tracking-wide text-cream">Change Admin Password</h2>
        <form onSubmit={handlePasswordChange} className="max-w-sm space-y-3 rounded-lg border border-line bg-panel p-5">
          <Field label="Current password">
            <input
              type="password"
              className={inputCls}
              value={pwCurrent}
              onChange={(e) => setPwCurrent(e.target.value)}
            />
          </Field>
          <Field label="New password (min 6 characters)">
            <input
              type="password"
              className={inputCls}
              value={pwNew}
              onChange={(e) => setPwNew(e.target.value)}
            />
          </Field>
          <Button type="submit" loading={pwSaving} variant="outline">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  "focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream";

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <label className="mb-1 block text-xs text-clay">{label}</label>
      {children}
    </div>
  );
}
