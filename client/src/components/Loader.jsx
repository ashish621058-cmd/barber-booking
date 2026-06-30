// components/Loader.jsx
import React from "react";
import { Scissors } from "lucide-react";

export default function Loader({ fullScreen = false, label = "Loading..." }) {
  const content = (
    <div className="flex flex-col items-center gap-3 text-clay">
      <Scissors className="h-8 w-8 animate-pulse text-brass" />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">{content}</div>
    );
  }
  return <div className="flex items-center justify-center py-16">{content}</div>;
}
