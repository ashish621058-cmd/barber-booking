// components/QuickContactBar.jsx
import React from "react";
import { Phone, MessageCircle } from "lucide-react";
import { useShop } from "../context/ShopContext";

/** Fixed bottom-right quick actions: call the barber or message on WhatsApp. */
export default function QuickContactBar() {
  const { shopInfo } = useShop();
  if (!shopInfo) return null;

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-3">
      <a
        href={`https://wa.me/${shopInfo.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Message on WhatsApp"
        className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-ink shadow-lg transition hover:scale-105"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <a
        href={`tel:${shopInfo.phone}`}
        aria-label="Call the shop"
        className="focus-ring flex h-12 w-12 items-center justify-center rounded-full bg-brass text-ink shadow-brass transition hover:scale-105"
      >
        <Phone className="h-6 w-6" />
      </a>
    </div>
  );
}
