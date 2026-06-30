// components/Navbar.jsx
import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Scissors } from "lucide-react";
import { useShop } from "../context/ShopContext";

export default function Navbar() {
  const { shopInfo } = useShop();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/#services", label: "Services" },
    { to: "/#about", label: "About" },
    { to: "/#hours", label: "Hours" },
    { to: "/#reviews", label: "Reviews" },
    { to: "/#contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2 text-cream">
          <Scissors className="h-5 w-5 text-brass" />
          <span className="font-display text-xl uppercase tracking-wide">
            {shopInfo?.shopName || "The Royal Cut"}
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a key={l.to} href={l.to} className="text-sm text-clay transition hover:text-brass">
              {l.label}
            </a>
          ))}
          <NavLink
            to="/book"
            className="focus-ring rounded-md bg-brass px-4 py-2 text-sm font-semibold text-ink shadow-brass transition hover:bg-brass-light"
          >
            Book Now
          </NavLink>
        </div>

        <button
          className="focus-ring text-cream md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-line bg-ink px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <a
                key={l.to}
                href={l.to}
                onClick={() => setOpen(false)}
                className="text-sm text-clay hover:text-brass"
              >
                {l.label}
              </a>
            ))}
            <NavLink
              to="/book"
              onClick={() => setOpen(false)}
              className="rounded-md bg-brass px-4 py-2 text-center text-sm font-semibold text-ink"
            >
              Book Now
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
