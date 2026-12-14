import Link from "next/link";
import { Questions } from "@/components/editorial";
import { InformationPage } from "@/components/information-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/faq", "ToolsRivet FAQ", "Answers about supported browsers, local processing, clipboard permissions, preview detection and temporary webhook inboxes.");

export default function FAQPage() {
  return (
    <InformationPage title="Frequently asked questions" path="/faq">
      <Questions items={[
        ["Do I need to sign in or install anything?", "The tools work in a current browser without an account. Interactive previews need JavaScript. You can read the guides and examples without it."],
        ["Where does pasted input go?", "The homepage detector and browser-only tools process pasted text locally. Webhook Inspector sends its inbox requests to the server and holds incoming test payloads in memory for a limited time."],
        ["Why did the homepage choose a different format?", "Detection uses recognizable patterns. Some strings fit more than one format. Select the intended tool from the directory to choose the operation yourself."],
        ["Why did the Copy button fail?", "The browser may block clipboard access on an insecure origin or when permissions are denied. Select and copy the output manually or use the Download button where available."],
        ["Can I recover an expired webhook inbox?", "No. Inboxes last up to 30 minutes, hold the latest 20 captured requests and may disappear earlier if the server process restarts. Create another inbox and resend a synthetic event."],
        ["Does the UUID generator work over HTTP?", "Secure browser randomness is generally available on HTTPS and localhost. Use HTTPS if you open the site through a remote or local-network address."],
        ["What should I include in a bug report?", "Include the tool, browser version, input mode, expected behavior and a synthetic input that reproduces it. Remove credential values and private callback URLs."],
      ]} />
      <p>To replace an expired inbox, open <Link href="/tools/webhook-inspector">Webhook Inspector</Link>. For hands-on walkthroughs, browse the <Link href="/blog">developer guides</Link>. Read the <Link href="/privacy">Privacy Policy</Link> for details or <Link href="/contact">contact the maintainer</Link> with a question.</p>
    </InformationPage>
  );
}
