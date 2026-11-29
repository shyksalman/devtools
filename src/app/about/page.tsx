import Link from "next/link";
import { InformationPage } from "@/components/information-page";
import { pageMetadata, projectUrl } from "@/lib/seo";

export const metadata = pageMetadata("/about", "About ToolsRivet", "Meet the maintainer and learn how ToolsRivet’s free developer tools handle your input.");

export default function AboutPage() {
  return (
    <InformationPage title="About ToolsRivet" path="/about">
      <p>ToolsRivet is a collection of free developer tools maintained by Salman Ahmed. Use them in your browser to inspect API responses, prepare test fixtures, convert data formats and debug input errors without creating an account.</p>
      <section>
        <h2>How the tools work</h2>
        <p>Formatters, converters and generators process input in your browser. Each tool explains the input it supports and includes an example. Webhook Inspector uses a temporary server inbox because it needs to receive HTTP requests from external services.</p>
      </section>
      <section><h2>How we check examples</h2><p>Tool guides use synthetic data and explain what their output can verify. If you find a mismatch, report it with a reproducible input so the maintainer can test and correct it.</p></section>
      <p>Explore the <Link href="/#tools">tool directory</Link>, read the <Link href="/blog">developer guides</Link>, browse the <a href={projectUrl}>source code</a> or <Link href="/contact">contact the maintainer</Link>.</p>
    </InformationPage>
  );
}
