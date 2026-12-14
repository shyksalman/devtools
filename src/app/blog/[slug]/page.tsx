import { DisplayAd } from "@/components/display-ad";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, CodeExample, Questions, RelatedLinks, StructuredData, breadcrumbData } from "@/components/editorial";
import { getGuide, guidePath, guidePublicationDate, guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";
import { canonicalUrl, SITE_URL } from "@/lib/site-url";
import { tools } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };
const author = { name: "Salman Ahmed", path: "/about" };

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
  const url = canonicalUrl(path);
  const dateLabel = (date: string) => new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
  const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Developer guides" }, { href: path, label: guide.title }];
  const toolLinks = tools.filter(({ slug }) => guide.tools.includes(slug)).map(({ slug, name }) => ({ href: "/tools/" + slug, label: name }));
  const guideLinks = guides.filter(({ slug }) => guide.related.includes(slug)).map(({ slug, title }) => ({ href: guidePath(slug), label: title }));

  return (
    <main id="main" tabIndex={-1} className="inner-page editorial-page">
      <StructuredData nodes={[
        breadcrumbData(crumbs),
        {
          "@type": "Article", headline: guide.title, description: guide.intro,
          url, mainEntityOfPage: url,
          datePublished: guidePublicationDate, dateModified: guide.updatedOn,
          author: { "@type": "Person", name: author.name, url: canonicalUrl(author.path) },
          publisher: { "@type": "Organization", "@id": SITE_URL + "/#org", name: "ToolsRivet", url: SITE_URL },
        },
      ]} />
      <Breadcrumbs items={crumbs} />
      <article>
        <header className="page-heading">
          <h1>{guide.title}</h1>
          <p className="page-description">{guide.intro}</p>
          <p className="editorial-byline">By <Link href={author.path} className="underline">{author.name}</Link> · <time dateTime={guidePublicationDate}>{dateLabel(guidePublicationDate)}</time>
            {guide.updatedOn && <> · Updated <time dateTime={guide.updatedOn}>{dateLabel(guide.updatedOn)}</time></>}
          </p>
        </header>
        <div className="editorial-flow">
          {guide.toolExample && (
            <p>
              <Link className="text-accent underline" href={"/tools/" + guide.toolExample.slug}>{guide.toolExample.label}</Link>
              {" "}{guide.toolExample.task}
            </p>
          )}
          {guide.sections.map(({ title, paragraphs, code }) => (
            <section key={title}>
              <h2>{title}</h2>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {code && <CodeExample label={code.language}>{code.source}</CodeExample>}
              {code?.result && <CodeExample label={code.resultLabel ?? "Result"}>{code.result}</CodeExample>}
            </section>
          ))}
          <DisplayAd placement="content" />
          <section><h2>Frequently asked questions</h2><Questions items={guide.faq} /></section>
          <section><h2>Try it with these tools</h2><RelatedLinks links={toolLinks} /></section>
          <section><h2>Technical reference</h2><a className="text-accent underline" href={guide.reference.href}>{guide.reference.label}</a></section>
          <section><h2>Related developer guides</h2><RelatedLinks links={guideLinks} /></section>
        </div>
      </article>
    </main>
  );
}
