import Link from "next/link";

export function DataHandlingNote({ usesServer }: { usesServer: boolean }) {
  return (
    <section className="mt-6 max-w-3xl text-sm text-muted" aria-labelledby="data-handling-title">
      <h2 id="data-handling-title" className="mb-1 font-semibold text-ink">How your data is handled</h2>
      {usesServer ? (
        <p>ToolsRivet holds up to 20 recent requests per inbox in server memory, including the body, method, receipt time and selected headers. The inbox lasts up to 30 minutes. You can delete it early, and a server restart can clear it. Google AdSense loads separately on this page and may receive browsing data as described in our <Link className="text-accent underline" href="/privacy">Privacy Policy</Link>.</p>
      ) : (
        <p>This tool processes your input and output in your browser without sending them over the network. Google AdSense loads separately and may receive browsing data as described in our <Link className="text-accent underline" href="/privacy">Privacy Policy</Link>.</p>
      )}
    </section>
  );
}
