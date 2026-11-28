import { ToolHeading } from "@/components/tool-heading";
import { pageMetadata } from "@/lib/seo";
import { ToolStructuredData } from "@/components/tool-structured-data";
import { ToolGuide } from "@/components/tool-guide";
import { JsonFormatter } from "@/components/json-formatter";

const description = "Format, beautify, minify and validate JSON instantly in your browser. Your data never leaves your device.";
export const metadata = pageMetadata("/tools/json-formatter", "JSON Formatter, Minifier & Repair", description);

export default function JsonFormatterPage() {
  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <ToolStructuredData slug="json-formatter" name="JSON Formatter" description={description} />
      <ToolHeading title="JSON Formatter" description="Beautify, minify and validate JSON with helpful error feedback." />
      <JsonFormatter />
      <ToolGuide slug="json-formatter" limits="Accepts a single standard JSON value. Correct JSON handles trailing commas. Check payload-specific requirements with the receiving schema." related={["json-validator", "json-comparer", "json-to-typescript"]} />
    </main>
  );
}
