import { CodeExample, Questions, RelatedLinks } from "@/components/editorial";
import { guides, guidePath } from "@/lib/guides";
import { tools } from "@/lib/tools";
import { toolGuides } from "@/lib/workbench/guides";
import { toolRecipes } from "@/lib/workbench/recipes";

export function ToolGuide({ slug, limits, related }: { slug: string; limits: string; related: readonly string[] }) {
  const guide = toolGuides[slug];
  const recipe = toolRecipes[slug];
  const relatedTools = related.map((slug) => ({ href: "/tools/" + slug, label: tools.find((tool) => tool.slug === slug)!.name }));
  const articles = guides.filter((guide) => guide.tools.includes(slug)).slice(0, 4)
    .map((guide) => ({ href: guidePath(guide.slug), label: guide.title }));

  return (
    <div className="editorial-flow mt-10 max-w-3xl border-t border-line pt-8">
      <section><h2>What this tool does</h2><p>{recipe.purpose}</p></section>
      <section><h2>When to use it</h2><p>{recipe.why}</p></section>
      <section>
        <h2>How to use it</h2>
        <ol className="list-decimal space-y-2 pl-6">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <section>
        <h2>Worked example</h2><p>{guide.example}</p>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <CodeExample label="Example input">{recipe.input}</CodeExample>
          <CodeExample label="Example output">{recipe.output}</CodeExample>
        </div>
      </section>
      <section><h2>Supported features and limitations</h2><p>{limits}</p></section>
      <section><h2>Common mistakes and edge cases</h2><p>{guide.pitfalls}</p></section>
      <section><h2>Frequently asked questions</h2><Questions items={guide.faq} /></section>
      <section><h2>Related tools</h2><RelatedLinks links={relatedTools} /></section>
      <section><h2>Developer guides</h2><RelatedLinks links={articles} /></section>
    </div>
  );
}
