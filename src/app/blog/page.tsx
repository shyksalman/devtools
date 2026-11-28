import Link from "next/link";
import { BreadcrumbData, Breadcrumbs } from "@/components/editorial";
import { guides, guidePath } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/blog", "Developer Guides", "Practical guides to JSON, cron, webhooks, SQL, regular expressions and web formats, with runnable examples and related browser tools.");
const crumbs = [{ href: "/", label: "Home" }, { href: "/blog", label: "Developer guides" }];

export default function BlogPage() {
  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <BreadcrumbData items={crumbs} />
      <header className="page-heading">
        <Breadcrumbs items={crumbs} />
        <h1>Developer guides</h1>
        <p className="page-description">Work through real examples for data formats, automation and debugging. Each guide links to tools you can use to try the workflow.</p>
      </header>
      <ul className="guide-grid">
        {guides.map((guide) => <li key={guide.slug}><Link href={guidePath(guide.slug)}>
          <h2>{guide.title}</h2><p>{guide.description}</p>
        </Link></li>)}
      </ul>
    </main>
  );
}
