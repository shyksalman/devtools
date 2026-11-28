import Link from "next/link";
import { InformationPage } from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/disclaimer", "Tool and Content Disclaimer", "Understand what ToolsRivet outputs can tell you, where independent verification is needed, and the limits of temporary inboxes.");

export default function DisclaimerPage() {
  return (
    <InformationPage title="Tool and Content Disclaimer" path="/disclaimer">
      <section><h2>Outputs are development aids</h2><p>Examples and previews help with inspection and testing. Check the output against your application’s actual schema, runtime, database dialect or scheduler before deploying changes. The tools may reject unsupported inputs or give incomplete results for formats with extensions.</p></section>
      <section><h2>Security and correctness checks</h2><p>The <Link href="/tools/jwt-decoder">JWT Decoder</Link> displays claims without verifying signatures. The <Link href="/tools/json-validator">JSON Validator</Link> checks syntax. Your application still needs to verify tokens and enforce the data contracts it accepts. Generated commands and queries are displayed for review before you decide whether to run them.</p></section>
      <section><h2>Availability and retention</h2><p>The <Link href="/tools/webhook-inspector">Webhook Inspector</Link> is a temporary debugging service. Keep any records you need in your own test environment. Inboxes can expire, be evicted by a restart, or become unavailable when a different server process receives the request.</p></section>
      <p>For an inaccurate example or unexpected result, <Link href="/contact">contact the maintainer</Link> with a small synthetic reproduction.</p>
    </InformationPage>
  );
}
