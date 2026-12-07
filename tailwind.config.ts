import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink: "#090a0f", panel: "#12141c", line: "rgba(255,255,255,.10)", muted: "#a1a1aa", violet: "#9b8cff" },
    boxShadow: { glow: "0 0 45px rgba(139,92,246,.18)" }
  }},
  plugins: []
};
export default config;
