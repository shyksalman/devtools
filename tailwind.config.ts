import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: { mono: ["var(--mono)"] },
      colors: {
        "canvas": "color-mix(in srgb, var(--bg) calc(<alpha-value> * 100%), transparent)",
        "panel": "color-mix(in srgb, var(--surface) calc(<alpha-value> * 100%), transparent)",
        "editor": "color-mix(in srgb, var(--bg-subtle) calc(<alpha-value> * 100%), transparent)",
        "line": "color-mix(in srgb, var(--border) calc(<alpha-value> * 100%), transparent)",
        "ink": "color-mix(in srgb, var(--text) calc(<alpha-value> * 100%), transparent)",
        "muted": "color-mix(in srgb, var(--text-3) calc(<alpha-value> * 100%), transparent)",
        "accent": "color-mix(in srgb, var(--accent) calc(<alpha-value> * 100%), transparent)",
        "accent-hover": "color-mix(in srgb, var(--focus) calc(<alpha-value> * 100%), transparent)",
        "success": "color-mix(in srgb, var(--success) calc(<alpha-value> * 100%), transparent)",
        "danger": "color-mix(in srgb, var(--danger) calc(<alpha-value> * 100%), transparent)",
        "syntax": "color-mix(in srgb, var(--tok-key) calc(<alpha-value> * 100%), transparent)",
      }
    }
  },
  plugins: []
};

export default config;
