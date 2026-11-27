import Link from "next/link";
import { Boxes, Github } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-3" aria-label="DevToolBox home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/25"><Boxes size={19} /></span>
          <span className="text-base font-semibold tracking-tight">DevTool<span className="text-accent">Box</span></span>
        </Link>
        <nav className="flex items-center gap-3 text-sm text-muted sm:gap-6">
          <Link className="transition hover:text-white" href="/#tools">All tools</Link>
          <Link className="hidden transition hover:text-white sm:inline" href="/tools/json-formatter">JSON Formatter</Link>
          <a className="hidden items-center gap-2 transition hover:text-white sm:flex" href="https://github.com" target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
        </nav>
      </div>
    </header>
  );
}
