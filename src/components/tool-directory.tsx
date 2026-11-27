"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight, Sparkles } from "lucide-react";
import { categories, tools } from "@/lib/tools";

export function ToolDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");

  const filtered = useMemo(() => tools.filter((tool) => {
    const matchesCategory = category === "All" || tool.category === category;
    const haystack = `${tool.name} ${tool.description} ${tool.category}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase().trim());
  }), [category, query]);

  return (
    <section id="tools" className="mx-auto max-w-7xl scroll-mt-16 px-5 py-16">
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-mint"><Sparkles size={14} /> The toolbox</div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Small tools. <span className="text-muted">Big time-savers.</span></h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">A growing collection of practical utilities for everyday development work.</p>
        </div>
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search developer tools" placeholder="Search developer tools..." className="h-11 w-full rounded-xl border border-line bg-panel pl-10 pr-4 text-sm outline-none transition placeholder:text-muted/70 focus:border-accent/70 focus:ring-2 focus:ring-accent/10" />
        </div>
      </div>
      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        {categories.map((item) => (
          <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition ${category === item ? "border-accent/50 bg-accent/15 text-white" : "border-line bg-panel text-muted hover:border-slate-500 hover:text-white"}`}>{item}</button>
        ))}
      </div>
      {filtered.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => {
            const Icon = tool.icon;
            const available = tool.status === "available";
            const content = (
              <div className={`group flex h-full min-h-44 flex-col rounded-2xl border border-line bg-panel/70 p-5 transition ${available ? "hover:-translate-y-1 hover:border-accent/50 hover:bg-panel hover:shadow-glow" : "opacity-80"}`}>
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-accent"><Icon size={19} /></span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${available ? "bg-mint/10 text-mint" : "bg-slate-700/40 text-muted"}`}>{available ? "Try it" : "Coming soon"}</span>
                </div>
                <h3 className="font-semibold tracking-tight text-white">{tool.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted">{tool.description}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted"><span>{tool.category}</span><ArrowUpRight className={`transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${available ? "text-accent" : "opacity-30"}`} size={16} /></div>
              </div>
            );
            return available ? <Link href={`/tools/${tool.slug}`} key={tool.slug}>{content}</Link> : <div key={tool.slug}>{content}</div>;
          })}
        </div>
      ) : <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center text-sm text-muted">No tools match “{query}”. Try another search.</div>}
      <p className="mt-5 text-xs text-muted">{filtered.length} {filtered.length === 1 ? "tool" : "tools"} shown</p>
    </section>
  );
}
