/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Playfair Display'", "serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        vault: {
          bg: "#f5f4f0",
          card: "#ffffff",
          primary: "#0f0f0f",
          accent: "#1a6b4a",
          "accent-light": "#d4ede4",
          muted: "#8a8a8a",
          border: "#e2e0db",
          success: "#1a6b4a",
          error: "#c0392b",
        },
      },
      boxShadow: {
        card: "0 2px 24px 0 rgba(0,0,0,0.06)",
        float: "0 8px 40px 0 rgba(0,0,0,0.10)",
        glow: "0 0 40px 0 rgba(26,107,74,0.15)",
      },
    },
  },
  plugins: [],
};
