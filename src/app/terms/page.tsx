import Link from "next/link";
import { InformationPage } from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/terms", "Terms of Use", "Read the usage conditions for ToolsRivet utilities, generated output and temporary webhook inboxes.");

export default function TermsPage() {
  return (
    <InformationPage title="Terms of Use" path="/terms">
      <section><h2>Using ToolsRivet</h2><p>ToolsRivet provides free tools and guides for development and testing. Use the service only with data and systems you are authorized to handle. Keep access credentials and confidential information out of shared screenshots, reports and temporary webhook inboxes.</p></section>
      <section><h2>Use of temporary endpoints</h2><p>Send small synthetic test requests and respect the <Link href="/privacy#webhook">request and inbox limits</Link>. Do not use the service to deliver harmful, unsolicited or unlawful material, probe third-party systems, or interfere with other users. The inbox may expire or become unavailable between requests.</p></section>
      <section><h2>Review generated output</h2><p>Check generated code, queries, schedules and conversions before using them. You control where that output runs and what data it uses. See the <Link href="/disclaimer">Disclaimer</Link> for tool limitations and the <Link href="/privacy">Privacy Policy</Link> for handling of submitted data.</p></section>
      <section><h2>Questions or misuse reports</h2><p>Use the <Link href="/contact">contact page</Link> to report a problem. Include enough detail to identify the tool and behavior while omitting private data.</p></section>
    </InformationPage>
  );
}
