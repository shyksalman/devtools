import Link from "next/link";
import { StructuredData } from "@/components/editorial";
import { InformationPage } from "@/components/information-page";
import { maintainerName, pageMetadata, projectUrl } from "@/lib/seo";
import { canonicalUrl, SITE_URL } from "@/lib/site-url";

export const metadata = pageMetadata("/about", "About ToolsRivet", "Meet the maintainer and learn how ToolsRivet’s free developer tools handle your input.");
const githubUrl = "https://github.com/shyksalman";
const linkedinUrl = "https://www.linkedin.com/in/salman-ahmed-software-engineer/";

export default function AboutPage() {
  const aboutUrl = canonicalUrl("/about");
  const personId = aboutUrl + "#maintainer";
  return (
    <InformationPage title="About ToolsRivet" path="/about">
      <StructuredData nodes={[
        { "@type": "Person", "@id": personId, name: maintainerName, url: aboutUrl, sameAs: [githubUrl, linkedinUrl] },
        { "@type": "Organization", "@id": SITE_URL + "/#org", name: "ToolsRivet", url: SITE_URL, logo: canonicalUrl("/icon.svg"), sameAs: [projectUrl] },
      ]} />
      <p>{maintainerName} builds and maintains ToolsRivet. The site brings everyday developer utilities together so you can inspect API responses, prepare test fixtures, convert data formats and debug input errors without creating an account.</p>
      <p>Find {maintainerName} on <a href={githubUrl}>GitHub</a> and <a href={linkedinUrl}>LinkedIn</a>.</p>
      <section>
        <h2>How the tools work</h2>
        <p>Formatters, converters and generators process input in your browser. Each tool explains the input it supports and includes an example. Webhook Inspector uses a temporary server inbox because it needs to receive HTTP requests from external services.</p>
      </section>
      <section><h2>How we check examples</h2><p>Examples use synthetic data. The <a href={projectUrl + "/blob/HEAD/tests/workbench.test.cjs"}>workbench tests</a> compare deterministic outputs with documented results and check cases such as invalid input and time zone changes. The <a href={projectUrl + "/blob/HEAD/tests/browser-smoke.cjs"}>browser checks</a> exercise interactive workflows. If you find a mismatch, report it with a reproducible input so the maintainer can test and correct it.</p></section>
      <p>Explore the <Link href="/#tools">tool directory</Link>, read the <Link href="/blog">developer guides</Link>, browse the <a href={projectUrl}>source code</a> or <Link href="/contact">contact the maintainer</Link>.</p>
    </InformationPage>
  );
}
