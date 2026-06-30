// admin/ServicesPanel.jsx
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import api, { adminUpdateServices } from "../services/api";
import Button from "../components/Button";
import Loader from "../components/Loader";

export default function ServicesPanel() {
  const [services, setServices] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/services")
      .then((r) => setServices(r.data.data))
      .catch(() => toast.error("Could not load services."));
  }, []);

  function updateField(idx, field, value) {
    setServices((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  }

  function addService() {
    setServices((prev) => [
      ...prev,
      { id: `svc-${Date.now()}`, name: "New Service", description: "", price: 100, duration: 30, active: true },
    ]);
  }

  function removeService(idx) {
    setServices((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const cleaned = services.map((s) => ({
        ...s,
        price: Number(s.price),
        duration: Number(s.duration),
      }));
      await adminUpdateServices(cleaned);
      toast.success("Services updated.");
    } catch (err) {
      toast.error(err.message || "Could not save services.");
    } finally {
      setSaving(false);
    }
  }

  if (!services) return <Loader label="Loading services..." />;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl uppercase tracking-wide text-cream">Manage Services</h1>
        <Button variant="outline" onClick={addService}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      <div className="space-y-4">
        {services.map((s, idx) => (
          <div key={s.id} className="rounded-lg border border-line bg-panel p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Name">
                <input
                  value={s.name}
                  onChange={(e) => updateField(idx, "name", e.target.value)}
                  className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
                />
              </Field>
              <Field label="Price (₹)">
                <input
                  type="number"
                  value={s.price}
                  onChange={(e) => updateField(idx, "price", e.target.value)}
                  className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
                />
              </Field>
              <Field label="Duration (min)">
                <input
                  type="number"
                  step={5}
                  value={s.duration}
                  onChange={(e) => updateField(idx, "duration", e.target.value)}
                  className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
                />
              </Field>
              <Field label="Active">
                <select
                  value={s.active === false ? "no" : "yes"}
                  onChange={(e) => updateField(idx, "active", e.target.value === "yes")}
                  className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
                >
                  <option value="yes">Visible to customers</option>
                  <option value="no">Hidden</option>
                </select>
              </Field>
            </div>
            <div className="mt-3">
              <Field label="Description">
                <input
                  value={s.description || ""}
                  onChange={(e) => updateField(idx, "description", e.target.value)}
                  className="focus-ring w-full rounded-md border border-line bg-ink px-3 py-2 text-sm text-cream"
                />
              </Field>
            </div>
            <button
              onClick={() => removeService(idx)}
              className="focus-ring mt-3 flex items-center gap-1.5 text-xs text-clay hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove service
            </button>
          </div>
        ))}
      </div>

      <Button onClick={handleSave} loading={saving} className="mt-6">
        Save All Changes
      </Button>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-clay">{label}</label>
      {children}
    </div>
  );
}
