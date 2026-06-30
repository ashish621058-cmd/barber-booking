// components/Footer.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, MessageCircle } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function Footer() {
  const { shopInfo } = useShop();
  if (!shopInfo) return null;

  return (
    <footer id="contact" className="border-t border-line bg-panel">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl uppercase tracking-wide text-cream">
            {shopInfo.shopName}
          </h3>
          <p className="mt-2 text-sm text-clay">{shopInfo.tagline}</p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="flex items-start gap-2 text-clay">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass" />
            {shopInfo.address}
          </p>
          <a
            href={`tel:${shopInfo.phone}`}
            className="flex items-center gap-2 text-clay transition hover:text-brass"
          >
            <Phone className="h-4 w-4 text-brass" /> {shopInfo.phone}
          </a>
          <a
            href={`https://wa.me/${shopInfo.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-clay transition hover:text-brass"
          >
            <MessageCircle className="h-4 w-4 text-brass" /> Chat on WhatsApp
          </a>
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          <a
            href={shopInfo.mapLink}
            target="_blank"
            rel="noreferrer"
            className="focus-ring rounded-md border border-brass/50 px-4 py-2 text-sm text-brass transition hover:bg-brass/10"
          >
            Get Directions
          </a>
          <Link
            to="/admin/login"
            className="text-xs text-clay/70 underline-offset-4 hover:text-brass hover:underline"
          >
            Shop owner login
          </Link>
        </div>
      </div>

      <div className="border-t border-line px-5 py-4 text-center text-xs text-clay/60">
        © {new Date().getFullYear()} {shopInfo.shopName}. Built for walk-ins who'd rather not wait.
      </div>
    </footer>
  );
}
