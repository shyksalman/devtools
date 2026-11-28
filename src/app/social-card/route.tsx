import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: 88, color: "#ecede7", backgroundColor: "#161918",
      borderTop: "14px solid #e1b579",
    }}>
      <div style={{ display: "flex", color: "#e1b579", fontSize: 70 }}>{"{ }"}</div>
      <div style={{ display: "flex", fontSize: 112, fontWeight: 700 }}>DevToolBox</div>
      <div style={{ display: "flex", fontSize: 38, color: "#a5ada7" }}>Everyday developer tools</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
