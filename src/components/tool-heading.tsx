import Link from "next/link";

export function ToolHeading({ title, description, usesServer = false, showPrivacyNote = true }: {
  title: string;
  description: string;
  usesServer?: boolean;
  showPrivacyNote?: boolean;
}) {
  return (
    <header className="page-heading">
      <nav aria-label="Breadcrumb" className="page-breadcrumb">
        <Link href="/#tools">All tools</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1>{title}</h1>
      <p className="page-description">{description}</p>
      {showPrivacyNote && <p className={usesServer ? "tool-note server" : "tool-note"}>
        {usesServer ? "Test requests are stored for up to 30 minutes. Use synthetic data." : "Runs in your browser. Your input stays on this device."}
      </p>}
    </header>
  );
}
