/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#15110D",      // near-black warm charcoal background
        panel: "#1E1812",    // raised surface
        line: "#2E2419",     // hairline borders
        brass: "#C7973F",    // primary gold/brass accent
        "brass-light": "#E0B566",
        cream: "#F3ECDD",    // primary text on dark
        clay: "#8A6A45",     // muted secondary text
        maroon: "#6B2A2A",   // deep accent for status/danger
      },
      fontFamily: {
        display: ["'Bebas Neue'", "'Oswald'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      letterSpacing: {
        widest2: "0.25em",
      },
      boxShadow: {
        brass: "0 0 0 1px rgba(199,151,63,0.35), 0 8px 24px -8px rgba(199,151,63,0.25)",
      },
    },
  },
  plugins: [],
};
