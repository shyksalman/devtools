import { pageMetadata } from "@/lib/seo";
import { ToolPageLayout } from "@/components/tool-page-layout";
import { JsonFormatter } from "@/components/json-formatter";

const title = "JSON Formatter & Beautifier";
const description = "Format, beautify or minify JSON in your browser and fix trailing commas in one click. Copy or download the result. Nothing is uploaded.";
const introduction = "Paste JSON to reindent it for reading, compact it to one line, or remove trailing commas with one click. Copy or download the result. Everything runs in your browser and your input stays on this device.";
export const metadata = pageMetadata("/tools/json-formatter", "JSON Formatter, Beautifier & Minifier Online", description);

export default function JsonFormatterPage() {
  return (
    <ToolPageLayout slug="json-formatter" title={title} description={description} introduction={introduction} showPrivacyNote={false}
      limits="Accepts a single standard JSON value. Use Minify for documents nested more than 512 levels deep. Correct JSON handles trailing commas. Check payload-specific requirements with the receiving schema."
      related={["json-validator", "json-comparer", "json-to-typescript"]}>
      <JsonFormatter />
    </ToolPageLayout>
  );
}
