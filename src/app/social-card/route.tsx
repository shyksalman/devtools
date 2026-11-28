import { ImageResponse } from "next/og";
import { RivetMark } from "@/components/rivet-mark";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: 88, color: "#F6F4EF", backgroundColor: "#141C2E",
      borderTop: "14px solid #FF8A4C",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 100, letterSpacing: "-0.02em" }}>
        <RivetMark size={112} reversed />
        <div style={{ display: "flex" }}>
          <span>tools</span><span style={{ color: "#FF8A4C", fontWeight: 700 }}>rivet</span>
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 30, fontSize: 38, color: "#C9CEDA" }}>Everyday developer tools</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
