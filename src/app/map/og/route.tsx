import { cardImage } from "@/lib/social/card";
import { mapPreview } from "../metadata";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { scope, source, detail, areas, title } = mapPreview(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  const longName = areas.some(area => area.name.length > 38);
  return cardImage(scope, (
    <div style={{ display: "flex", flexDirection: "column", width: 1048, marginTop: areas.length ? 32 : 77 }}>
      <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: title.length > 26 ? 64 : 78, letterSpacing: -2, lineHeight: 1 }}>
        {title}
      </div>
      {areas.map(({ id, name, value }) => (
        <div key={id} style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderTop: "2px solid #dcdae8", height: longName ? 76 : 67,
        }}>
          <div style={{ display: "flex", width: 800, fontSize: longName ? 27 : 35, lineHeight: 1.1 }}>{name}</div>
          <div style={{ display: "flex", fontSize: 44, color: "#4231ed" }}>{value}</div>
        </div>
      ))}
      <div style={{ display: "flex", width: 960, marginTop: 9, fontSize: areas.length ? 23 : 32, lineHeight: 1.25, color: "#393959" }}>
        {detail}
      </div>
      <div style={{ display: "flex", marginTop: 10, fontSize: 23, color: "#4231ed" }}>{source}</div>
    </div>
  ), { waveOffset: areas.length ? 68 : 25 });
}
