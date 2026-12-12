import { ImageResponse } from "next/og";
import { presetRuns } from "./scenario";

export const alt = "How fast will AI change jobs? Compare AI capability with business use and U.S. work through 2046.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Cover() {
  const rows = presetRuns.central.paths.filter(r=>[2031,2036,2046].includes(r.year));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding:"44px 66px", background: "#f8f6f0", color: "#242e50" }}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:32,color:"#3846aa"}}><strong>jobsdata.ai</strong><span>Work in 2046</span></div>
      <div style={{display:"flex",margin:"36px 0",fontSize:70,fontWeight:700,lineHeight:1.1,letterSpacing:-2}}>How fast will AI change jobs?</div>
      <div style={{display:"flex",fontSize:28,marginBottom:20}}>Share of selected digital work</div>
      {rows.map(r=><div key={r.year} style={{display:"flex",alignItems:"center",marginBottom:26,fontSize:31}}>
        <b style={{width:120}}>{r.year}</b><div style={{display:"flex",width:900,flexDirection:"column"}}>
          <div style={{width:r.digital*900,height:21,background:"#3846aa",marginBottom:5}}/>
          <div style={{width:r.digital*r.digitalUse*900,height:21,background:"#106e62"}}/>
        </div></div>)}
      <div style={{display:"flex",fontSize:26,marginTop:10}}><b style={{color:"#3846aa",marginRight:48}}>AI can do it</b><b style={{color:"#106e62"}}>Companies put AI to work</b></div>
    </div>, size,
  );
}
