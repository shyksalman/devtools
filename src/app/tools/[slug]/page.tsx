import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonComparer } from "@/components/json-comparer";
import { ToolWorkbench } from "@/components/tool-workbench";
import { WebhookInspector } from "@/components/webhook-inspector";
import { getSiteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";
import { toolContent } from "@/lib/workbench/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(toolContent).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = Object.hasOwn(toolContent, slug) ? toolContent[slug] : undefined;
  if (!content) notFound();
  return { title: content.title, description: content.description, alternates: getSiteUrl() ? { canonical: "/tools/" + slug } : undefined };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const content = Object.hasOwn(toolContent, slug) ? toolContent[slug] : undefined;
  if (!content) notFound();
  const isWebhook = slug === "webhook-inspector";

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted"><Link href="/#tools" className="hover:text-white">All tools</Link><span aria-hidden="true"> / </span><span aria-current="page">{content.title}</span></nav>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{content.title}</h1>
      <p className="mb-5 mt-3 max-w-3xl text-sm leading-6 text-muted">{content.description}</p>
      <p className="mb-5 text-sm text-mint">{isWebhook ? "Use synthetic payloads. The server temporarily stores incoming requests." : "Runs in your browser. Your input stays on this device."}</p>
      {isWebhook ? <WebhookInspector /> : slug === "json-comparer" ? <JsonComparer /> : <ToolWorkbench key={slug} slug={slug} content={content} />}
      <div className="mt-10 grid gap-6 border-t border-line pt-7 md:grid-cols-3">
        <section><h2 className="text-sm font-semibold">How to use it</h2><p className="mt-2 text-sm leading-6 text-muted">{content.usage}</p></section>
        <section><h2 className="text-sm font-semibold">Supported inputs</h2><p className="mt-2 text-sm leading-6 text-muted">{content.limits}</p></section>
        <section><h2 className="text-sm font-semibold">Related tools</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {content.related.map((related) => <li key={related}><Link className="text-accent hover:underline" href={"/tools/" + related}>{tools.find((tool) => tool.slug === related)?.name}</Link></li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}
