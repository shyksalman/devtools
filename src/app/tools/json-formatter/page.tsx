import { DisplayAd } from "@/components/display-ad";
import { ToolHeading } from "@/components/tool-heading";
import { pageMetadata } from "@/lib/seo";
import { ToolStructuredData } from "@/components/tool-structured-data";
import { ToolGuide } from "@/components/tool-guide";
import { JsonFormatter } from "@/components/json-formatter";

const title = "JSON Formatter & Beautifier";
const description = "Format, beautify or minify JSON in your browser and fix trailing commas in one click. Copy or download the result. Nothing is uploaded.";
const introduction = "Paste JSON to reindent it for reading, compact it to one line, or remove trailing commas with one click. Copy or download the result. Everything runs in your browser and your input stays on this device.";
export const metadata = pageMetadata("/tools/json-formatter", "JSON Formatter, Beautifier & Minifier Online", description);

export default function JsonFormatterPage() {
  return (
    <main id="main" tabIndex={-1} className="inner-page">
      <ToolStructuredData slug="json-formatter" name={title} description={introduction} />
      <DisplayAd placement="banner" />
      <ToolHeading title={title} description={introduction} showPrivacyNote={false} />
      <JsonFormatter />
      <ToolGuide slug="json-formatter" limits="Accepts a single standard JSON value. Correct JSON handles trailing commas. Check payload-specific requirements with the receiving schema." related={["json-validator", "json-comparer", "json-to-typescript"]} />
    </main>
  );
}
