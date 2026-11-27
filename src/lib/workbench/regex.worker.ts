import { regexMatches } from "./transforms";

self.onmessage = ({ data }: MessageEvent<{ input: string; pattern: string; flags: string }>) => {
  try {
    self.postMessage({ text: regexMatches(data.pattern, data.flags, data.input) });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Invalid regular expression." });
  }
};
