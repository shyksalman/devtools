import { InformationPage } from "@/components/information-page";
import { pageMetadata, projectUrl } from "@/lib/seo";

export const metadata = pageMetadata("/contact", "Contact ToolsRivet", "Contact the ToolsRivet maintainer about bugs, feature requests or privacy questions.");

export default function ContactPage() {
  return (
    <InformationPage title="Contact ToolsRivet" path="/contact">
      <p>Contact Salman Ahmed through his <a href="https://www.salmanahmed.live">portfolio</a> or <a href="https://www.linkedin.com/in/salman-ahmed-software-engineer/">LinkedIn profile</a> for privacy questions and general feedback.</p>
      <section>
        <h2>Report a bug or suggest a feature</h2>
        <p>Open an issue in the <a href={projectUrl + "/issues"}>ToolsRivet GitHub repository</a>. Include the tool name, steps to reproduce the behavior, your browser version and a small synthetic example. Keep credentials, webhook URLs and private data out of public reports.</p>
      </section>
      <section><h2>Report an inaccurate guide or privacy concern</h2><p>For a guide correction, include the article URL, the section, the software version and the result you observed alongside the expected result. For privacy or misuse reports, contact the maintainer privately through the channels above. Avoid putting personal information into a public issue.</p></section>
    </InformationPage>
  );
}
