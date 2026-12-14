export const jwtSample = "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJkZW1vLXVzZXIiLCJleHAiOjE5MDAwMDAwMDB9.";
export const curlSample = "curl 'https://example.com/api/items' \\\n  -H 'Accept: application/json' \\\n  --json '{\"name\":\"demo\"}'";

export const formatterSample = '{"id":"sku-42","stock":[3,8]}';
export const comparisonSamples = [
  '{"project":"ToolsRivet","version":1,"tools":["format","validate"],"legacy":true}',
  '{"project":"ToolsRivet","version":2,"tools":["format","validate","compare"],"privacy":"local"}',
];
export const webhookSample = JSON.stringify({ event: "demo.created", test: true });
