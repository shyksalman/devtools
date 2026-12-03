import { DisplayAd } from "@/components/display-ad";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonComparer } from "@/components/json-comparer";
import { ToolWorkbench } from "@/components/tool-workbench";
import { WebhookInspector } from "@/components/webhook-inspector";
import { pageMetadata } from "@/lib/seo";
import { ToolStructuredData } from "@/components/tool-structured-data";
import { ToolHeading } from "@/components/tool-heading";
import { ToolGuide } from "@/components/tool-guide";
import { toolContent } from "@/lib/workbench/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(toolContent).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = Object.hasOwn(toolContent, slug) ? toolContent[slug] : undefined;
  if (!content) notFound();
  return pageMetadata("/tools/" + slug, content.searchTitle ?? content.title, content.description);
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const content = Object.hasOwn(toolContent, slug) ? toolContent[slug] : undefined;
  if (!content) notFound();
  const isWebhook = slug === "webhook-inspector";
  const introduction = content.intro ?? content.description;
  const limits = slug === "json-validator" ? (
    <>{content.limits} For trailing commas, use <Link className="text-accent underline" href="/tools/json-formatter">Correct JSON in the JSON Formatter</Link>.</>
  ) : content.limits;

  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <ToolStructuredData slug={slug} name={content.title} description={introduction} />
      {!isWebhook && <DisplayAd placement="banner" />}
      <ToolHeading title={content.title} description={introduction} usesServer={isWebhook} showPrivacyNote={!content.intro} />
      {isWebhook ? <WebhookInspector /> : slug === "json-comparer" ? <JsonComparer /> : <ToolWorkbench key={slug} slug={slug} content={{ inputLabel: content.inputLabel, action: content.action, sample: content.sample, extension: content.extension }} />}
      <ToolGuide slug={slug} limits={limits} related={content.related} />
    </main>
  );
}
