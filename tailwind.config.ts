import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Syne", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        yada: {
          obsidian: "#0F0F0F",
          ink: "#1A1A2E",
          slate: "#2D2D44",
          mist: "#6B7280",
          cloud: "#E5E7EB",
          snow: "#F9F9F9",
          lime: "#C8F135",
          "lime-dark": "#A0C12A",
          "lime-soft": "#D4F55A",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-lime": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(200,241,53,0)" },
          "50%": { boxShadow: "0 0 0 8px rgba(200,241,53,0.2)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "pulse-lime": "pulse-lime 2s ease-in-out infinite",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)",
        elevated: "0 4px 16px rgba(0,0,0,0.12)",
        "lime-glow": "0 0 20px rgba(200,241,53,0.35)",
        "lime-sm": "0 0 8px rgba(200,241,53,0.25)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
