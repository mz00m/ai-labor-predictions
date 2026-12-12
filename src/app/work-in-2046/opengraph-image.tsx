import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const alt = "Who gets the first job when AI does the easy work? A JobsData forecast for 2031, 2036 and 2046.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Cover() {
  const illustration = await readFile(path.join(process.cwd(), "public/images/work-2046-pittsburgh.svg"));
  const art = await sharp(illustration).png().toBuffer();
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f8f6f0", color: "#242e50" }}>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:32, padding:"42px 64px 0", color:"#3846aa" }}>
        <strong>jobsdata.ai</strong><span>2031   /   2036   /   2046</span>
      </div>
      <div style={{ display:"flex", padding:"30px 64px", fontSize:70, fontWeight:700, lineHeight:1.1, letterSpacing:-2 }}>
        Who gets the first job when AI does the easy work?
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={"data:image/png;base64," + art.toString("base64")} width={1200} height={300} alt="" style={{ marginTop:"auto" }} />
    </div>, size,
  );
}
