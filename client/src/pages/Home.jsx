// pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Star, Clock, IndianRupee } from "lucide-react";
import { useShop } from "../context/ShopContext";
import SectionHeading from "../components/SectionHeading";
import Button from "../components/Button";
import Loader from "../components/Loader";

const WEEKDAY_LABELS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

function formatTime12(time24) {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
}

export default function Home() {
  const { shopInfo, services, loading, error } = useShop();

  if (loading) return <Loader fullScreen label="Opening the shop..." />;

  if (error || !shopInfo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-clay">Could not reach the booking server.</p>
        <p className="text-sm text-clay/70">{error}</p>
        <p className="text-xs text-clay/50">
          Make sure the backend is running on the URL set in VITE_API_BASE_URL.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-grain relative">
      {/* HERO */}
      <section className="relative z-10 mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 pb-24 pt-16 sm:pt-24">
        <span className="font-mono text-xs uppercase tracking-widest2 text-brass">
          Walk in late, walk out on time
        </span>
        <h1 className="max-w-2xl font-display text-5xl uppercase leading-[1.05] tracking-wide text-cream sm:text-7xl">
          {shopInfo.shopName}
        </h1>
        <p className="max-w-lg text-lg text-clay">{shopInfo.tagline}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/book">
            <Button className="px-7 py-3 text-base">Book Your Slot</Button>
          </Link>
          <a href="#services">
            <Button variant="outline" className="px-7 py-3 text-base">
              See Services
            </Button>
          </a>
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm text-clay/80">
          <Star className="h-4 w-4 fill-brass text-brass" />
          Rated by regulars who used to hate waiting around.
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="relative z-10 mx-auto max-w-6xl px-5 py-20">
        <SectionHeading mark="01" eyebrow="The Menu" title="Services & Pricing" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div key={s.id} className="rounded-lg border border-line bg-panel p-5">
              <h3 className="font-display text-xl uppercase tracking-wide text-cream">{s.name}</h3>
              {s.description && <p className="mt-1 text-sm text-clay">{s.description}</p>}
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1 font-semibold text-brass">
                  <IndianRupee className="h-3.5 w-3.5" />
                  {s.price}
                </span>
                <span className="flex items-center gap-1 text-clay">
                  <Clock className="h-3.5 w-3.5" />
                  {s.duration} min
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative z-10 mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-10 sm:grid-cols-2">
          <SectionHeading mark="02" eyebrow="The Barber" title="About the Shop" />
          <p className="text-clay sm:pt-2">{shopInfo.about}</p>
        </div>
      </section>

      {/* WORKING HOURS */}
      <section id="hours" className="relative z-10 mx-auto max-w-6xl px-5 py-20">
        <SectionHeading mark="03" eyebrow="Open Hours" title="Working Hours" />
        <div className="mt-10 max-w-md divide-y divide-line rounded-lg border border-line bg-panel">
          {Object.entries(shopInfo.workingHours || {}).map(([day, hrs]) => (
            <div key={day} className="flex items-center justify-between px-5 py-3 text-sm">
              <span className="text-cream">{WEEKDAY_LABELS[day]}</span>
              <span className={hrs.closed ? "text-clay/50" : "text-brass"}>
                {hrs.closed ? "Closed" : `${formatTime12(hrs.open)} – ${formatTime12(hrs.close)}`}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="relative z-10 mx-auto max-w-6xl px-5 py-20">
        <SectionHeading mark="04" eyebrow="Word On The Street" title="Reviews" />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {(shopInfo.reviews || []).map((r, i) => (
            <div key={i} className="rounded-lg border border-line bg-panel p-5">
              <div className="mb-2 flex gap-0.5">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-brass text-brass" />
                ))}
              </div>
              <p className="text-sm text-clay">“{r.comment}”</p>
              <p className="mt-3 text-xs font-semibold text-cream">— {r.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA strip */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-24">
        <div className="flex flex-col items-center gap-5 rounded-lg border border-brass/30 bg-panel px-6 py-12 text-center">
          <h3 className="font-display text-3xl uppercase tracking-wide text-cream sm:text-4xl">
            Skip the wait. Book your slot.
          </h3>
          <Link to="/book">
            <Button className="px-8 py-3 text-base">Book Your Slot Now</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
