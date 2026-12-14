import { DisplayAd } from "@/components/display-ad";
import Link from "next/link";
import type { ReactNode } from "react";
import { CodeExample, Questions, RelatedLinks } from "@/components/editorial";
import { getGuide, guides, guidePath } from "@/lib/guides";
import { tools } from "@/lib/tools";
import { toolGuides } from "@/lib/workbench/guides";
import { toolRecipes } from "@/lib/workbench/recipes";

export function ToolGuide({ slug, limits, related }: { slug: string; limits: ReactNode; related: readonly string[] }) {
  const guide = toolGuides[slug];
  const recipe = toolRecipes[slug];
  const isComparer = slug === "json-comparer";
  const isFormatter = slug === "json-formatter";
  const linksToComparer = isFormatter || slug === "json-validator";
  const relatedTools = related.map((relatedSlug) => ({
    href: "/tools/" + relatedSlug,
    label: linksToComparer && relatedSlug === "json-comparer" ? "JSON diff tool" : tools.find((tool) => tool.slug === relatedSlug)!.name,
  }));
  const articles = guides.filter((article) => article.tools.includes(slug) && article.slug !== guide.omitGuide).slice(0, 4)
    .map((guide) => isFormatter && guide.slug === "uuid-in-python" ? getGuide("json-vs-yaml")! : guide)
    .map((guide) => ({ href: guidePath(guide.slug), label: guide.title }));
  const extraArticle = guide.extraGuide && getGuide(guide.extraGuide);
  if (extraArticle) articles.push({ href: guidePath(extraArticle.slug), label: extraArticle.title });

  return (
    <div className="editorial-flow mt-10 max-w-3xl border-t border-line pt-8">
      <section><h2>What this tool does</h2><p>{recipe.purpose}</p></section>
      {guide.explanation && (
        <section>
          <h2>{guide.explanation.title}</h2>
          <p>{guide.explanation.text}</p>
        </section>
      )}
      {slug === "json-validator" && (
        <section>
          <h2>What does a JSON validator check?</h2>
          <p>It checks syntax only: one complete value, double quotes around keys and strings, no trailing commas, and no comments. It does not check your data against a schema, so an API can still reject a payload that passes here if it needs different properties or types. When the root type comes back as string for a document you expected to be an object, the payload was probably serialized twice.</p>
        </section>
      )}
      {isFormatter && (
        <section>
          <h2>Formatter, beautifier and pretty print: what’s the difference?</h2>
          <p>For JSON, these terms mean the same thing: reindenting parsed data so people can read it. Minify does the opposite and removes the whitespace. Both modes preserve the original number text, escape sequences and repeated keys. Other parsers may round large numbers or discard repeated keys, so send identifiers as strings and use unique names.</p>
        </section>
      )}
      {isComparer && (
        <section>
          <h2>JSON diff vs. a plain text diff</h2>
          <p>A text diff compares lines, so reindenting a file or reordering object keys marks nearly everything as changed. This tool parses both documents first and compares values, and flags numbers that could lose precision. The trade-off is arrays: items are compared by position, so inserting one item at the start shifts every later index. Sort both arrays by a stable key before comparing if their order isn’t meaningful.</p>
        </section>
      )}
      {slug !== "webhook-inspector" && <DisplayAd placement="content" />}
      <section><h2>When to use it</h2><p>{recipe.why}</p></section>
      <section>
        <h2>How to use it</h2>
        <ol className="list-decimal space-y-2 pl-6">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        {guide.usageLink && (
          <p className="mt-2">
            {guide.usageLink.before}<Link className="text-accent underline" href={guide.usageLink.href}>{guide.usageLink.label}</Link>{guide.usageLink.after}
          </p>
        )}
        {isFormatter && <p className="mt-2">To see what changed between two versions, use the <Link className="text-accent underline" href="/tools/json-comparer">JSON diff tool</Link>.</p>}
        {isComparer && <p className="mt-2">If either side is minified, run it through the <Link className="text-accent underline" href="/tools/json-formatter">JSON Formatter</Link> first, and check each side with the <Link className="text-accent underline" href="/tools/json-validator">JSON Validator</Link> if you get a parse error.</p>}
      </section>
      <section>
        <h2>Worked example</h2><p>{guide.example}</p>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <CodeExample label="Example input">{recipe.input}</CodeExample>
          <CodeExample label={["jwt-decoder", "regex-tester", "cron-generator", "webhook-inspector"].includes(slug) ? "Output summary" : "Example output"}>{recipe.output}</CodeExample>
        </div>
        {slug === "curl-to-python" && (
          <>
            <h3>POST JSON with basic authentication</h3>
            <p>The JSON option selects POST, sets JSON headers and sends the literal body as UTF-8 bytes when you run the generated code. The user option becomes a Python auth tuple. Use placeholder credentials in examples.</p>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <CodeExample label="cURL command">{`curl 'https://example.com/api/items' -u 'demo:pass' --json '{"name":"demo"}'`}</CodeExample>
              <CodeExample label="Generated Python arguments">{`"POST",
"https://example.com/api/items",
headers={"Content-Type":"application/json","Accept":"application/json"},
auth=("demo", "pass"),
data="{\\"name\\":\\"demo\\"}".encode("utf-8"),`}</CodeExample>
            </div>
          </>
        )}
        {slug === "html-formatter" && (
          <>
            <h3>Whitespace between inline elements</h3>
            <p>The space between these spans separates two words visually. After formatting, check that the words still appear separated. Also check text in a pre element and elements with a custom CSS white-space rule.</p>
            <CodeExample label="Inline HTML with a visible space">{'<span>Build</span> <span>passed</span>'}</CodeExample>
          </>
        )}
      </section>
      <section>
        <h2>Supported features and limitations</h2>
        <p>{limits}{guide.limitationsLink && <> <Link className="text-accent underline" href={guide.limitationsLink.href}>{guide.limitationsLink.label}</Link>.</>}</p>
      </section>
      <section><h2>Common mistakes and edge cases</h2><p>{guide.pitfalls}</p></section>
      <section><h2>Frequently asked questions</h2><Questions items={guide.faq} /></section>
      <section><h2>Related tools</h2><RelatedLinks links={relatedTools} /></section>
      <section><h2>Developer guides</h2><RelatedLinks links={articles} /></section>
    </div>
  );
}
