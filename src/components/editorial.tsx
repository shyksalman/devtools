import Link from "next/link";
import type { Question } from "@/lib/guides/types";
import { getSiteUrl } from "@/lib/site-url";

export function Questions({ items }: { items: readonly Question[] }) {
  return (
    <dl className="editorial-questions">
      {items.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}
    </dl>
  );
}

export function CodeExample({ label, children }: { label: string; children: string }) {
  return (
    <figure className="editorial-code">
      <figcaption>{label}</figcaption>
      <pre tabIndex={0} aria-label={label}><code>{children}</code></pre>
    </figure>
  );
}

export function RelatedLinks({ links }: { links: readonly { href: string; label: string }[] }) {
  return <ul className="editorial-links">{links.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>;
}

type Crumb = { href: string; label: string };

export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="page-breadcrumb">
      {items.map(({ href, label }, index) => (
        <span key={href} className="inline-flex items-center gap-2">
          {index > 0 && <span aria-hidden="true">/</span>}
          {index === items.length - 1 ? <span aria-current="page">{label}</span> : <Link href={href}>{label}</Link>}
        </span>
      ))}
    </nav>
  );
}

export function breadcrumbData(origin: URL, items: readonly Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ href, label }, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: new URL(href, origin).href,
    })),
  };
}

export function BreadcrumbData({ items }: { items: readonly Crumb[] }) {
  const origin = getSiteUrl();
  return origin && <StructuredData nodes={[breadcrumbData(origin, items)]} />;
}

export function StructuredData({ nodes }: { nodes: readonly object[] }) {
  const data = { "@context": "https://schema.org", "@graph": nodes };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
