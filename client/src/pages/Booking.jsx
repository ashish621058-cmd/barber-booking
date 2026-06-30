// pages/Booking.jsx
import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useShop } from "../context/ShopContext";
import { useAvailableSlots } from "../hooks/useAvailableSlots";
import { createBooking } from "../services/api";
import StepIndicator from "../components/StepIndicator";
import ServiceCard from "../components/ServiceCard";
import DatePicker from "../components/DatePicker";
import TimeSlotGrid from "../components/TimeSlotGrid";
import Button from "../components/Button";
import Loader from "../components/Loader";
import BookingSuccess from "./BookingSuccess";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
    .getDate()
    .toString()
    .padStart(2, "0")}`;
}

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
    .getDate()
    .toString()
    .padStart(2, "0")}`;
}

export default function Booking() {
  const { shopInfo, services, loading } = useShop();
  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState(null);
  const [formErrors, setFormErrors] = useState([]);

  const { data: slotData, loading: slotsLoading } = useAvailableSlots(date, service?.id);

  const min = todayStr();
  const max = useMemo(
    () => (shopInfo ? addDays(min, shopInfo.advanceBookingDays || 30) : min),
    [shopInfo, min]
  );

  const isDateDisabled = (dateStr) => {
    if (!shopInfo) return true;
    const weekday = new Date(dateStr).toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
    const hrs = shopInfo.workingHours?.[weekday];
    const holiday = (shopInfo.holidays || []).includes(dateStr);
    return !hrs || hrs.closed || holiday;
  };

  if (loading) return <Loader fullScreen label="Preparing booking form..." />;

  if (completedBooking) {
    return <BookingSuccess booking={completedBooking} />;
  }

  function goNext() {
    if (step === 1 && !service) return toast.error("Pick a service to continue.");
    if (step === 2 && !date) return toast.error("Pick a date to continue.");
    if (step === 3 && !time) return toast.error("Pick a time slot to continue.");
    if (step === 4) {
      const errs = [];
      if (!customerName.trim()) errs.push("Name is required.");
      if (!/^(\+?91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
        errs.push("Enter a valid 10-digit phone number.");
      }
      if (errs.length) {
        setFormErrors(errs);
        return;
      }
      setFormErrors([]);
    }
    setStep((s) => Math.min(5, s + 1));
  }

  function goBack() {
    setStep((s) => Math.max(1, s - 1));
  }

  async function handleConfirm() {
    setSubmitting(true);
    try {
      const booking = await createBooking({
        customerName,
        phone,
        serviceId: service.id,
        date,
        time,
        notes,
      });
      toast.success("Booking confirmed!");
      setCompletedBooking(booking);
    } catch (err) {
      if (err.status === 409) {
        toast.error("That slot was just taken. Please choose another time.");
        setTime(null);
        setStep(3);
      } else if (err.errors?.length) {
        toast.error(err.errors[0]);
      } else {
        toast.error(err.message || "Could not create booking.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="mb-2 text-center font-display text-3xl uppercase tracking-wide text-cream sm:text-4xl">
        Book Your Appointment
      </h1>
      <p className="mb-8 text-center text-sm text-clay">
        {shopInfo?.shopName} — pick a service, time, and you're set.
      </p>

      <StepIndicator currentStep={step} />

      {step === 1 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((s) => (
            <ServiceCard
              key={s.id}
              service={s}
              selected={service?.id === s.id}
              onSelect={(sv) => {
                setService(sv);
                setTime(null);
              }}
            />
          ))}
        </div>
      )}

      {step === 2 && (
        <DatePicker
          value={date}
          onChange={(d) => {
            setDate(d);
            setTime(null);
          }}
          minDate={min}
          maxDate={max}
          isDisabled={isDateDisabled}
        />
      )}

      {step === 3 && (
        <div>
          <p className="mb-4 text-sm text-clay">
            Showing slots for <span className="text-brass">{service?.name}</span> ({service?.duration} min) on{" "}
            <span className="text-brass">{date}</span>.
          </p>
          <TimeSlotGrid
            slots={slotData?.slots || []}
            value={time}
            onChange={setTime}
            loading={slotsLoading}
          />
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-clay">Full Name</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Rahul Mehta"
              className="focus-ring w-full rounded-md border border-line bg-panel px-4 py-2.5 text-cream placeholder:text-clay/40"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-clay">Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              inputMode="numeric"
              className="focus-ring w-full rounded-md border border-line bg-panel px-4 py-2.5 text-cream placeholder:text-clay/40"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-clay">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any style preference or request"
              rows={3}
              className="focus-ring w-full rounded-md border border-line bg-panel px-4 py-2.5 text-cream placeholder:text-clay/40"
            />
          </div>
          {formErrors.length > 0 && (
            <ul className="space-y-1 text-sm text-red-300">
              {formErrors.map((e, i) => (
                <li key={i}>• {e}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {step === 5 && (
        <div className="rounded-lg border border-line bg-panel p-6">
          <h2 className="mb-4 font-display text-xl uppercase tracking-wide text-brass">
            Confirm Your Booking
          </h2>
          <dl className="space-y-2 text-sm">
            <Row label="Service" value={`${service?.name} (₹${service?.price})`} />
            <Row label="Date" value={date} />
            <Row label="Time" value={time} />
            <Row label="Duration" value={`${service?.duration} min`} />
            <Row label="Name" value={customerName} />
            <Row label="Phone" value={phone} />
            {notes && <Row label="Notes" value={notes} />}
          </dl>
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="ghost" onClick={goBack} disabled={step === 1 || submitting}>
          Back
        </Button>
        {step < 5 ? (
          <Button onClick={goNext}>Continue</Button>
        ) : (
          <Button onClick={handleConfirm} loading={submitting}>
            Confirm Booking
          </Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between border-b border-line/60 pb-2">
      <dt className="text-clay">{label}</dt>
      <dd className="text-right font-medium text-cream">{value}</dd>
    </div>
  );
}
