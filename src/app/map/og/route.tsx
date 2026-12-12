import { ImageResponse } from "next/og";
import { mapPreview } from "../metadata";

// The regional files are too large for the edge runtime.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { scope, source, detail, areas, title } = mapPreview(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  const nameSize = areas.some(area => area.name.length > 38) ? 30 : 38;
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", width: "100%", height: "100%",
      padding: "52px 66px", background: "#FAFAFF", color: "#151938", fontFamily: "sans-serif",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#4F52D4" }}>
        <span style={{ fontWeight: 700 }}>jobsdata.ai / map</span>
        <span>{scope}</span>
      </div>
      <div style={{ display: "flex", marginTop: 44, fontSize: 60, fontWeight: 700, letterSpacing: -1.6 }}>
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 18 }}>
        {areas.map(({ id, name, value }) => (
          <div key={id} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            borderTop: "1px solid #CDD2E5", height: areas.length === 2 ? 96 : 132,
          }}>
            <div style={{ display: "flex", width: 718, fontSize: nameSize, lineHeight: 1.1 }}>
              {name}
            </div>
            <div style={{ display: "flex", fontSize: areas.length === 2 ? 54 : 74, fontWeight: 700, color: "#4F52D4" }}>
              {value}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", marginTop: 24, fontSize: areas.length ? 29 : 39, lineHeight: 1.25, color: "#394663" }}>
        {detail}
      </div>
      <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#4F5870" }}>
        {source}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
