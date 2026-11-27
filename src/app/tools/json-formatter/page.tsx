import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSiteUrl } from "@/lib/site-url";
import { JsonFormatter } from "@/components/json-formatter";

export const metadata: Metadata = {
  title: "JSON Formatter, Minifier & Repair",
  alternates: getSiteUrl() ? { canonical: "/tools/json-formatter" } : undefined,
  description: "Format, beautify, minify and validate JSON instantly in your browser. Your data never leaves your device."
};

export default function JsonFormatterPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
      <div className="mb-8">
        <div className="mb-4 flex items-center gap-2 text-xs text-muted"><Link href="/" className="hover:text-white">Home</Link><ChevronRight size={13} /><span>JSON Formatter</span></div>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div><div className="mb-3 inline-flex rounded-full border border-mint/20 bg-mint/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-mint">Free developer tool</div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">JSON Formatter</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Beautify, minify and validate JSON with helpful error feedback. Everything runs locally in your browser.</p></div>
          <div className="rounded-xl border border-line bg-panel px-4 py-3 text-xs text-muted"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-mint" /> Private by design — no upload</div>
        </div>
      </div>
      <JsonFormatter />
      <div className="mt-10 grid gap-6 border-t border-line pt-8 md:grid-cols-3">
        <div><h2 className="text-sm font-semibold">What it does</h2><p className="mt-2 text-sm leading-6 text-muted">Format or minify JSON, or use Correct JSON to remove trailing commas. To check syntax without changing the text, use the <Link href="/tools/json-validator" className="text-accent hover:underline">JSON Validator</Link>.</p></div>
        <div><h2 className="text-sm font-semibold">Privacy first</h2><p className="mt-2 text-sm leading-6 text-muted">Your input is processed inside this browser tab. DevToolBox does not send your JSON to a server.</p></div>
        <div><h2 className="text-sm font-semibold">Supported format</h2><p className="mt-2 text-sm leading-6 text-muted">Standard JSON values: objects, arrays, strings, numbers, booleans and null.</p></div>
      </div>
    </main>
  );
}
