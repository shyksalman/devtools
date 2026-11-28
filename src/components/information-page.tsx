import type { ReactNode } from "react";
import { BreadcrumbData, Breadcrumbs } from "./editorial";

export function InformationPage({ title, path, children }: { title: string; path?: string; children: ReactNode }) {
  const crumbs = path && [{ href: "/", label: "Home" }, { href: path, label: title }];
  return (
    <main id="main" tabIndex={-1} className="inner-page mx-auto max-w-3xl">
      {crumbs && <BreadcrumbData items={crumbs} />}
      <header className="page-heading">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1>{title}</h1>
      </header>
      <div className="info-panel space-y-6 p-5 text-base leading-7 sm:p-8 text-muted [&_a]:text-accent [&_a]:underline [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink">
        {children}
      </div>
    </main>
  );
}
