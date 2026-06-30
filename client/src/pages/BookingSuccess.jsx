// pages/BookingSuccess.jsx
import React from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Phone, MessageCircle, MapPin } from "lucide-react";
import { useShop } from "../context/ShopContext";
import Button from "../components/Button";
import StatusBadge from "../components/StatusBadge";

export default function BookingSuccess({ booking }) {
  const { shopInfo } = useShop();

  if (!booking) return null;

  const waMessage = encodeURIComponent(
    `Hi! I have a booking at ${shopInfo?.shopName}. Booking ID: ${booking.bookingId}, ${booking.date} at ${booking.time}.`
  );

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-16 text-center animate-fadeUp">
      <CheckCircle2 className="h-14 w-14 text-brass" />
      <h1 className="mt-4 font-display text-3xl uppercase tracking-wide text-cream sm:text-4xl">
        Booking Confirmed
      </h1>
      <p className="mt-2 text-clay">
        We've saved your slot. Show this Booking ID at the shop if asked.
      </p>

      <div className="mt-8 w-full rounded-lg border border-line bg-panel p-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="text-left">
            <p className="font-mono text-xs uppercase tracking-widest2 text-clay">Booking ID</p>
            <p className="font-display text-2xl tracking-wide text-brass">{booking.bookingId}</p>
            <div className="mt-2">
              <StatusBadge status={booking.status} />
            </div>
          </div>
          <div className="rounded-md bg-white p-2">
            <QRCodeSVG value={booking.bookingId} size={96} />
          </div>
        </div>

        <dl className="mt-6 space-y-2 border-t border-line pt-4 text-left text-sm">
          <Row label="Service" value={booking.service?.name} />
          <Row label="Date" value={booking.date} />
          <Row label="Time" value={booking.time} />
          <Row label="Name" value={booking.customerName} />
          <Row label="Phone" value={booking.phone} />
        </dl>
      </div>

      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
        {shopInfo?.whatsapp && (
          <a
            href={`https://wa.me/${shopInfo.whatsapp}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1"
          >
            <Button variant="outline" className="w-full">
              <MessageCircle className="h-4 w-4" /> WhatsApp Shop
            </Button>
          </a>
        )}
        {shopInfo?.phone && (
          <a href={`tel:${shopInfo.phone}`} className="flex-1">
            <Button variant="outline" className="w-full">
              <Phone className="h-4 w-4" /> Call Shop
            </Button>
          </a>
        )}
        {shopInfo?.mapLink && (
          <a href={shopInfo.mapLink} target="_blank" rel="noreferrer" className="flex-1">
            <Button variant="outline" className="w-full">
              <MapPin className="h-4 w-4" /> Directions
            </Button>
          </a>
        )}
      </div>

      <Link to="/" className="mt-8 text-sm text-clay underline-offset-4 hover:text-brass hover:underline">
        Back to home
      </Link>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-clay">{label}</dt>
      <dd className="font-medium text-cream">{value}</dd>
    </div>
  );
}
