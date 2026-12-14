import Link from "next/link";
import { InformationPage } from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/privacy", "Privacy Policy", "Learn how ToolsRivet processes tool inputs, handles temporary webhook data and discloses Google advertising.");

export default function PrivacyPage() {
  return (
    <InformationPage title="Privacy Policy" path="/privacy">
      <section>
        <h2>Tool inputs</h2>
        <p>ToolsRivet requires no account. Tools such as JSON Formatter and JWT Decoder process the input you enter in your browser. The homepage detector and all tools except Webhook Inspector process pasted input locally. Generated code can make requests if you run it elsewhere. Copying or downloading output saves it through your device.</p>
      </section>
      <section>
        <h2 id="webhook">Webhook Inspector</h2>
        <p>When you create an inbox, ToolsRivet assigns a callback URL and a separate read token. Its server holds up to 20 recent requests in memory, including each request body, method, receipt time and selected headers (Content-Type, Content-Length and User-Agent). Requests over 64 KiB are rejected. Anyone with the callback URL can send a request. Reading or deleting the inbox requires its read token. Inboxes expire within 30 minutes. You can delete yours early from the inspector. A restart can clear an inbox, and a request routed to another server instance may fail to find it. Send synthetic test data and keep the callback URL and read token private.</p>
      </section>
      <section>
        <h2>Site requests and feedback</h2>
        <p>ToolsRivet stores your light or dark theme preference in your browser if you change it. Our hosting provider may process standard request information, such as IP addresses, requested URLs and browser details, to deliver and operate the site. If you contact us, we use the information you choose to send to respond and investigate your report. GitHub issues are public and subject to GitHub’s own privacy practices.</p>
      </section>
      <section><h2>Analytics, cookies and external links</h2><p>ToolsRivet loads Google’s AdSense script across the site, including pages without a visible ad. The script request can disclose browsing information such as your IP address and browser details to Google. Google advertising may use cookies and similar technologies as described below. Theme selection uses local storage. Fonts are served by ToolsRivet. Links to GitHub, LinkedIn, Google or a maintainer website open services with their own privacy practices.</p></section>
      <section>
        <h2>Google advertising</h2>
        <p>When Google AdSense is enabled on eligible ToolsRivet pages, Google and other ad partners may use cookies, web beacons, IP addresses or similar identifiers to serve and measure ads. Google may use cookies to personalize ads based on previous visits to this or other websites. Learn <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a> and manage personalized ads in <a href="https://myadcenter.google.com/">My Ad Center</a>. Where a consent prompt is provided, you can manage choices through that prompt.</p>
      </section>
      <p>For a privacy question, use the <Link href="/contact">contact page</Link>.</p>
    </InformationPage>
  );
}
