import Link from "next/link";
import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import { ArrowRight, Braces, CheckCircle2, LockKeyhole, Zap } from "lucide-react";
import { ToolDirectory } from "@/components/tool-directory";

export const metadata: Metadata = { alternates: getSiteUrl() ? { canonical: "/" } : undefined };

export default function HomePage() {
  return (
    <main>
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(91,122,220,.20),transparent_58%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:py-28 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent"><span className="h-1.5 w-1.5 rounded-full bg-mint" /> A better everyday developer workflow</div>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-.045em] sm:text-6xl">Your everyday dev tools, <span className="bg-gradient-to-r from-accent to-mint bg-clip-text text-transparent">all in one place.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted">Fast, focused utilities that help you format, convert, inspect and build. No account, no clutter — just get the job done.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/tools/json-formatter" className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-[#08101e] transition hover:bg-[#9ab1ff]">Open JSON Formatter <ArrowRight size={17} /></Link>
              <Link href="#tools" className="inline-flex h-12 items-center rounded-xl border border-line bg-panel px-5 text-sm font-medium text-white transition hover:border-slate-500">Explore all tools</Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted">
              <span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-mint" /> Free to use</span>
              <span className="flex items-center gap-2"><LockKeyhole size={14} className="text-mint" /> Browser-first privacy</span>
              <span className="flex items-center gap-2"><Zap size={14} className="text-mint" /> No signup required</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-6 rounded-[2rem] bg-accent/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-line bg-[#0b1220] shadow-2xl shadow-black/40">
              <div className="flex items-center justify-between border-b border-line px-4 py-3"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" /><span className="h-2.5 w-2.5 rounded-full bg-mint/80" /></div><span className="text-[11px] text-muted">example.json</span><Braces size={16} className="text-accent" /></div>
              <pre className="overflow-hidden p-6 text-xs leading-7 sm:text-sm"><code><span className="text-muted">{"{"}</span>{"\n"}  <span className="text-[#9ab1ff]">"project"</span>: <span className="text-[#a6e3a1]">"DevToolBox"</span>,{"\n"}  <span className="text-[#9ab1ff]">"fast"</span>: <span className="text-[#fab387]">true</span>,{"\n"}  <span className="text-[#9ab1ff]">"tools"</span>: [{"\n"}    <span className="text-[#a6e3a1]">"format"</span>, <span className="text-[#a6e3a1]">"validate"</span>,{"\n"}    <span className="text-[#a6e3a1]">"convert"</span>{"\n"}  ],{"\n"}  <span className="text-[#9ab1ff]">"madeFor"</span>: <span className="text-[#a6e3a1]">"developers"</span>{"\n"}<span className="text-muted">{"}"}</span></code></pre>
              <div className="flex items-center justify-between border-t border-line bg-panel/70 px-5 py-3"><span className="text-xs text-mint">✓ Valid JSON</span><span className="text-[11px] text-muted">Pretty-printed in your browser</span></div>
            </div>
          </div>
        </div>
      </section>
      <ToolDirectory />
    </main>
  );
}
