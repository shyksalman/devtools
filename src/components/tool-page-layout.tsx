import type { ReactNode } from "react";
import { DataHandlingNote } from "@/components/data-handling-note";
import { DisplayAd } from "@/components/display-ad";
import { ToolGuide } from "@/components/tool-guide";
import { ToolHeading } from "@/components/tool-heading";
import { ToolShare } from "@/components/tool-share";
import { ToolStructuredData } from "@/components/tool-structured-data";
import { canonicalUrl } from "@/lib/site-url";

export function ToolPageLayout({ slug, title, description, introduction, limits, related, showPrivacyNote, children }: {
  slug: string;
  title: string;
  description: string;
  introduction: string;
  limits: ReactNode;
  related: readonly string[];
  showPrivacyNote: boolean;
  children: ReactNode;
}) {
  const usesServer = slug === "webhook-inspector";
  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <ToolStructuredData slug={slug} name={title} description={description} />
      {!usesServer && <DisplayAd placement="banner" />}
      <ToolHeading title={title} description={introduction} usesServer={usesServer} showPrivacyNote={showPrivacyNote} />
      {children}
      <DataHandlingNote usesServer={usesServer} />
      <ToolShare url={canonicalUrl("/tools/" + slug)} name={title} />
      <ToolGuide slug={slug} limits={limits} related={related} />
    </main>
  );
}
