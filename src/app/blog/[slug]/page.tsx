import { DisplayAd } from "@/components/display-ad";
import { notFound } from "next/navigation";
import { Breadcrumbs, CodeExample, Questions, RelatedLinks, StructuredData, breadcrumbData } from "@/components/editorial";
import { getGuide, guidePath, guidePublicationDate, guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { tools } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  return pageMetadata(guidePath(guide.slug), guide.title, guide.description, { publishedTime: guidePublicationDate, modifiedTime: guide.updatedOn });
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const path = guidePath(guide.slug);
  const origin = getSiteUrl();
  const dateLabel = (date: string) => new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
  const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Developer guides" }, { href: path, label: guide.title }];
  const toolLinks = tools.filter(({ slug }) => guide.tools.includes(slug)).map(({ slug, name }) => ({ href: "/tools/" + slug, label: name }));
  const guideLinks = guides.filter(({ slug }) => guide.related.includes(slug)).map(({ slug, title }) => ({ href: guidePath(slug), label: title }));

  return (
    <main id="main" tabIndex={-1} className="inner-page editorial-page">
      {origin && <StructuredData nodes={[
        breadcrumbData(origin, crumbs),
        {
          "@type": "BlogPosting", headline: guide.title, description: guide.description,
          url: new URL(path, origin).href, mainEntityOfPage: new URL(path, origin).href,
          datePublished: guidePublicationDate, dateModified: guide.updatedOn ?? guidePublicationDate,
          author: { "@type": "Organization", name: "ToolsRivet", url: new URL("/about", origin).href },
          publisher: { "@id": new URL("#org", origin).href },
        },
      ]} />}
      <Breadcrumbs items={crumbs} />
      <article>
        <header className="page-heading">
          <h1>{guide.title}</h1>
          <p className="page-description">{guide.intro}</p>
          <p className="editorial-byline">ToolsRivet · <time dateTime={guidePublicationDate}>{dateLabel(guidePublicationDate)}</time>
            {guide.updatedOn && <> · Updated <time dateTime={guide.updatedOn}>{dateLabel(guide.updatedOn)}</time></>}
          </p>
        </header>
        <div className="editorial-flow">
          {guide.sections.map(({ title, paragraphs, code }) => (
            <section key={title}>
              <h2>{title}</h2>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {code && <CodeExample label={code.language}>{code.source}</CodeExample>}
              {code?.result && <CodeExample label="Result">{code.result}</CodeExample>}
            </section>
          ))}
          <DisplayAd placement="content" />
          <section><h2>Frequently asked questions</h2><Questions items={guide.faq} /></section>
          <section><h2>Try it with these tools</h2><RelatedLinks links={toolLinks} /></section>
          <section><h2>Related developer guides</h2><RelatedLinks links={guideLinks} /></section>
        </div>
      </article>
    </main>
  );
}
