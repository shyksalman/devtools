import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#090d16",
        panel: "#101725",
        line: "#202b3d",
        muted: "#91a0b8",
        accent: "#7c9cff",
        mint: "#62e6bd"
      },
      boxShadow: {
        glow: "0 0 50px rgba(124,156,255,.12)"
      }
    }
  },
  plugins: []
};

export default config;
