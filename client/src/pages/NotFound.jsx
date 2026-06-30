// pages/NotFound.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Scissors } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center">
      <Scissors className="h-10 w-10 text-brass" />
      <h1 className="font-display text-5xl uppercase tracking-wide text-cream">404</h1>
      <p className="text-clay">This page got left on the cutting room floor.</p>
      <Link to="/" className="text-brass underline-offset-4 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
