"use client";

import { createContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { informationPages, projectUrl } from "@/lib/seo";

type Theme = "light" | "dark";

export const SiteTheme = createContext<Theme | undefined>(undefined);

const popularTools = [
  ["json-formatter", "JSON Formatter"], ["jwt-decoder", "JWT Decoder"],
  ["cron-generator", "Cron Generator"], ["regex-tester", "Regex Tester"],
];

export function SiteShell({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<Theme>();
  const [systemTheme, setSystemTheme] = useState<Theme>();
  const theme = preference ?? systemTheme;
  const nextTheme = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemTheme(media.matches ? "dark" : "light");
    update();
    media.addEventListener("change", update);
    try {
      const stored = localStorage.getItem("dtb-theme");
      if (stored === "light" || stored === "dark") setPreference(stored);
    } catch { /* System preference is available without storage. */ }
    return () => media.removeEventListener("change", update);
  }, []);

  function toggleTheme() {
    setPreference(nextTheme);
    try { localStorage.setItem("dtb-theme", nextTheme); } catch { /* Keep the choice for this visit. */ }
  }

  return (
    <div className="site-shell" data-theme={preference}>
      <a href="#main" className="skip">Skip to content</a>
      <div className="wrap">
        <header className="top">
          <Link href="/" className="logo" aria-label="DevToolBox home">
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
              <rect width="30" height="30" rx="8" />
              <path d="M11 9.5c-2 0-2.5 1-2.5 2.5v1.2c0 1-.6 1.8-1.5 1.8.9 0 1.5.8 1.5 1.8V18c0 1.5.5 2.5 2.5 2.5M19 9.5c2 0 2.5 1 2.5 2.5v1.2c0 1 .6 1.8 1.5 1.8-.9 0-1.5.8-1.5 1.8V18c0 1.5-.5 2.5-2.5 2.5" fill="none" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            DevToolBox
          </Link>
          <nav aria-label="Main">
            <Link href="/#tools">Tools</Link>
            <Link className="hide-sm" href="/#how">How it works</Link>
            <Link href="/blog">Guides</Link>
            <Link className="hide-xs" href="/about">About</Link>
            <button type="button" className={theme === "light" ? "theme is-light" : "theme"} onClick={toggleTheme} aria-label={`Switch to ${nextTheme} mode`}>
              <Sun className="i-sun" size={18} aria-hidden="true" />
              <Moon className="i-moon" size={18} aria-hidden="true" />
            </button>
          </nav>
        </header>
        <SiteTheme.Provider value={theme}>{children}</SiteTheme.Provider>
        <footer className="site-footer">
          <div><Link href="/" className="logo">DevToolBox</Link><p>Free developer tools that run in your browser. © {new Date().getFullYear()} DevToolBox.</p></div>
          <nav aria-label="Popular tools">
            <h2>Popular tools</h2>
            <ul>{popularTools.map(([slug, name]) => <li key={slug}><Link href={`/tools/${slug}`}>{name}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Site">
            <h2>DevToolBox</h2>
            <ul>
              {informationPages.map(({ path, label }) => <li key={path}><Link href={path}>{label}</Link></li>)}
              <li><Link href="/blog">Developer guides</Link></li>
              <li><a href={projectUrl}>GitHub</a></li>
            </ul>
          </nav>
        </footer>
      </div>
    </div>
  );
}
