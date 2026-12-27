import { createServer } from "node:http";
import { initDb, pool, closeDb } from "./db.js";
import { refreshAll } from "./collectors.js";

const PORT=Number(process.env.PORT||3000);
const migrationToken=process.env.MIGRATION_TOKEN||"";
const importColumns:Record<string,string[]> = {
  teams:["team_id","name","short_name","updated_at"],
  players:["fpl_id","first_name","second_name","web_name","team_id","club","club_norm","element_type","status","news","chance_of_playing_next_round","updated_at"],
  injuries:["id","match_key","player_name","player_name_norm","club","club_norm","injury_type","injury_norm","status","expected_return","source","source_url","first_seen","last_seen","raw_payload","is_active","evidence_grade","independent_group","claim_type","source_published_at","expires_at","is_admin_only"],
  injury_events:["id","match_key","player_name","club","event_type","old_status","new_status","old_injury_type","new_injury_type","expected_return","source","source_url","observed_at","raw_payload"],
  source_cache:["cache_key","url","fetched_at","status_code","content_type","etag","last_modified","body"],
  source_state:["source","last_attempt_at","last_success_at","last_error","items_count","last_http_status","duration_ms"],
  context_cache:["cache_key","updated_at","payload"],
  context_news:["url","title","description","published_at","source_key","source_label","category","player_ids","team_ids","confidence","rationale","auto_rotation_pct","auto_xp","fetched_at","evidence_grade","independent_group","source_type","expires_at"],
  context_source_state:["source_key","source_label","last_attempt_at","last_success_at","last_error","item_count","http_status","duration_ms"],
  context_watch:["player_id","last_requested"],
  player_history_cache:["player_id","fetched_at","payload"]
};
const dashboard = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>FPL Intelligence</title><style>
:root{color-scheme:dark;font:14px/1.5 system-ui;background:#08111c;color:#e8f0fa}body{margin:0}main{max-width:1400px;margin:auto;padding:24px}.muted{color:#8da2ba}.top{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap;border-bottom:1px solid #26384d;padding-bottom:16px}.eyebrow{color:#70e0b0;font-size:11px;letter-spacing:.16em;font-weight:800}.title{font-size:30px;font-weight:900;margin:4px 0}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.card{background:#111e2d;border:1px solid #26384d;border-radius:12px;padding:14px}.metric{font-size:27px;font-weight:850}.filters{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}input,select,button{background:#0b1725;color:#e8f0fa;border:1px solid #31445b;border-radius:8px;padding:9px 11px}input{min-width:220px;flex:1}button{cursor:pointer}table{width:100%;border-collapse:collapse;min-width:850px}th,td{text-align:left;padding:10px;border-bottom:1px solid #26384d;vertical-align:top}th{color:#9db1c8;font-size:11px;text-transform:uppercase}.wrap{overflow:auto}.grade{font-weight:800}.A{color:#75e3b2}.B{color:#9fd3ff}.C{color:#ffd27b}.D{color:#ff9eae}.pill{display:inline-block;background:#1a2c40;border-radius:5px;padding:2px 6px;font-size:11px}.section{margin-top:16px}@media(max-width:700px){main{padding:12px}.grid{grid-template-columns:repeat(2,1fr)}.title{font-size:24px}}</style></head><body><main>
<header class="top"><div><div class="eyebrow">DONAU · FPL INTELLIGENCE</div><div class="title">Availability & context intelligence</div><div class="muted">Source provenance · independent corroboration · role and minutes signals</div></div><div><button id="reload">Refresh view</button> <span class="muted" id="asof">Loading…</span></div></header>
<section class="grid"><div class="card"><div class="muted">Active availability reports</div><div class="metric" id="total">—</div></div><div class="card"><div class="muted">Out</div><div class="metric" id="out">—</div></div><div class="card"><div class="muted">Doubt</div><div class="metric" id="doubt">—</div></div><div class="card"><div class="muted">Healthy sources</div><div class="metric" id="healthy">—</div></div></section>
<section class="card"><h3>Availability evidence</h3><div class="filters"><input id="q" placeholder="Search player, club, claim…"><select id="grade"><option value="all">All evidence grades</option><option>A</option><option>B</option><option>C</option><option>D</option></select><select id="status"><option value="all">All statuses</option><option value="out">Out</option><option value="doubt">Doubt</option></select></div><div class="wrap"><table><thead><tr><th>Player / club</th><th>Reported issue</th><th>Status</th><th>Grade</th><th>Independent sources</th><th>Latest source</th><th>Last seen</th></tr></thead><tbody id="rows"><tr><td colspan="7">Loading…</td></tr></tbody></table></div></section>
<section class="section grid"><div class="card"><h3>Source health</h3><div id="sources" class="muted">Loading…</div></div><div class="card"><h3>Evidence policy</h3><div class="muted">A = official / confirmed; B = strongly corroborated; C = credible early signal; D = speculation. Independent source groups are counted, not copied articles. FPL API status flags are administrative metadata only and are excluded from injury evidence.</div></div></section>
<script>
let data=null;const $=id=>document.getElementById(id);const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));function render(){if(!data)return;const items=data.injuries||[];const q=$("q").value.toLowerCase(),g=$("grade").value,s=$("status").value;const filtered=items.filter(x=>(g==="all"||x.evidence_grade===g)&&(s==="all"||x.status===s)&&(!q||(x.player_name+" "+x.club+" "+x.injury_type).toLowerCase().includes(q)));$("total").textContent=items.length;$("out").textContent=items.filter(x=>x.status==="out").length;$("doubt").textContent=items.filter(x=>x.status==="doubt").length;$("healthy").textContent=(data.sources||[]).filter(x=>x.last_success_at&&!x.last_error).length;$("rows").innerHTML=filtered.map(x=>'<tr><td><b>'+esc(x.player_name)+'</b><div class="muted">'+esc(x.club)+'</div></td><td>'+esc(x.injury_type)+'</td><td><span class="pill">'+esc(x.status)+'</span></td><td class="grade '+esc(x.evidence_grade)+'">'+esc(x.evidence_grade)+'</td><td>'+esc(x.independent_source_count)+'</td><td>'+esc(x.source_label||x.source)+'<div class="muted"><a href="'+esc(x.source_url||"#")+'" target="_blank" rel="noopener">open source</a></div></td><td>'+esc(x.last_seen)+'</td></tr>').join("")||'<tr><td colspan="7">No matching reports.</td></tr>';$("sources").innerHTML=(data.sources||[]).map(x=>'<div style="padding:5px 0;border-bottom:1px solid #26384d"><b>'+esc(x.source)+'</b><div>'+esc(x.last_success_at||"No successful run")+' · '+esc(x.items_count)+' records '+(x.last_error?'<span style="color:#ff9eae">'+esc(x.last_error)+'</span>':"")+'</div></div>').join("");$("asof").textContent="Updated "+new Date(data.asOf).toLocaleString()}
async function load(){try{const r=await fetch("/api/injuries",{cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);data=await r.json();render()}catch(e){$("asof").textContent="API error: "+e.message}}$("reload").onclick=load;["q","grade","status"].forEach(id=>$(id).addEventListener("input",render));load();setInterval(load,60000);
</script></main></body></html>`;

async function readBody(req:import("node:http").IncomingMessage) {
  const chunks:Buffer[]=[];let size=0;
  for await (const chunk of req) { const b=Buffer.from(chunk);size+=b.length;if(size>5_000_000)throw new Error("Request body exceeds 5 MB");chunks.push(b); }
  return Buffer.concat(chunks).toString("utf8");
}
function send(res:import("node:http").ServerResponse,status:number,value:unknown,contentType="application/json; charset=utf-8") {
  res.writeHead(status,{"content-type":contentType,"access-control-allow-origin":"*","access-control-allow-headers":"content-type,authorization,x-admin-token","access-control-allow-methods":"GET,POST,OPTIONS","cache-control":"no-store"});
  res.end(contentType.startsWith("text/html")?String(value):JSON.stringify(value));
}
function authorized(req:import("node:http").IncomingMessage) {
  return !!migrationToken && (req.headers["x-admin-token"]===migrationToken || req.headers.authorization===`Bearer ${migrationToken}`);
}
async function aggregateInjuries() {
  const q=await pool.query(`SELECT * FROM injuries WHERE is_active=true AND is_admin_only=false AND source <> 'fpl' AND (expires_at IS NULL OR expires_at>now()) ORDER BY last_seen DESC`);
  const groups=new Map<string,any[]>();
  for(const row of q.rows) { const k=String(row.match_key);if(!groups.has(k))groups.set(k,[]);groups.get(k)!.push(row); }
  const out:any[]=[];
  for(const [key,rows] of groups) {
    const rank=(s:string)=>s==="premierinjuries"?100:s==="official-club"?95:s==="bbc-pl"?80:s==="sky-football"?80:s==="guardian-pl"?75:s==="ffs-fpl"?65:50;
    rows.sort((a,b)=>rank(b.source)-rank(a.source)||String(b.last_seen).localeCompare(String(a.last_seen)));
    const p=rows[0],groups=[...new Set(rows.map(r=>r.independent_group||r.source))];
    out.push({...p,source_label:p.source,independent_source_count:groups.length,independent_sources:groups,all_sources:rows.map(r=>({source:r.source,source_url:r.source_url,evidence_grade:r.evidence_grade,independent_group:r.independent_group,last_seen:r.last_seen}))});
  }
  return out.sort((a,b)=>a.status===b.status?String(a.club).localeCompare(String(b.club)):a.status==="out"?-1:1);
}
const server=createServer(async(req,res)=>{
  try {
    if(req.method==="OPTIONS"){send(res,204,"");return;}
    const url=new URL(req.url||"/","http://localhost");
    if(req.method==="GET"&&url.pathname==="/"){send(res,200,dashboard,"text/html; charset=utf-8");return;}
    if(req.method==="GET"&&url.pathname==="/health"){send(res,200,{ok:true,service:"FPL Intelligence",asOf:new Date().toISOString()});return;}
    if(req.method==="GET"&&url.pathname==="/api/injuries"){
      const [injuries,sources,events]=await Promise.all([
        aggregateInjuries(),
        pool.query("SELECT source,last_attempt_at,last_success_at,last_error,items_count,last_http_status,duration_ms FROM source_state ORDER BY source"),
        pool.query("SELECT id,player_name,club,event_type,old_status,new_status,source,source_url,observed_at FROM injury_events ORDER BY observed_at DESC LIMIT 100")
      ]);
      send(res,200,{ok:true,asOf:new Date().toISOString(),summary:{total:injuries.length,out:injuries.filter(x=>x.status==="out").length,doubt:injuries.filter(x=>x.status==="doubt").length},injuries,sources:sources.rows,events:events.rows});return;
    }
    if(req.method==="GET"&&url.pathname==="/api/status"){
      const [sources,contextSources,counts]=await Promise.all([
        pool.query("SELECT * FROM source_state ORDER BY source"),
        pool.query("SELECT * FROM context_source_state ORDER BY source_key"),
        pool.query("SELECT COUNT(*) FILTER(WHERE is_active AND NOT is_admin_only) AS active_availability,COUNT(*) AS total_history FROM injuries")
      ]);
      send(res,200,{ok:true,asOf:new Date().toISOString(),sources:sources.rows,contextSources:contextSources.rows,counts:counts.rows[0]});return;
    }
    if(req.method==="GET"&&url.pathname==="/api/context"){
      const ids=(url.searchParams.get("ids")||"").split(",").map(Number).filter(n=>Number.isInteger(n)&&n>0).slice(0,100);
      const q=await pool.query("SELECT * FROM context_news WHERE expires_at IS NULL OR expires_at>now() ORDER BY published_at DESC NULLS LAST LIMIT 500");
      const items=q.rows.filter(row=>{let p:number[]=[];try{p=JSON.parse(row.player_ids||"[]")}catch{}return !ids.length||p.some(id=>ids.includes(id));});
      send(res,200,{ok:true,asOf:new Date().toISOString(),items});return;
    }
    if(req.method==="GET"&&url.pathname==="/api/evidence"){
      const id=Number(url.searchParams.get("player_id"));if(!Number.isInteger(id)||id<1){send(res,400,{ok:false,error:"player_id is required"});return;}
      const q=await pool.query("SELECT * FROM source_evidence WHERE player_id=$1 AND (expires_at IS NULL OR expires_at>now()) ORDER BY published_at DESC NULLS LAST,fetched_at DESC LIMIT 200",[id]);
      send(res,200,{ok:true,playerId:id,items:q.rows});return;
    }
    if(req.method==="POST"&&url.pathname==="/admin/import"){
      if(!authorized(req)){send(res,401,{ok:false,error:"Unauthorized"});return;}
      const payload=JSON.parse(await readBody(req));const table=String(payload.table||"");const rows=payload.rows;
      if(!importColumns[table]||!Array.isArray(rows)||rows.length>500){send(res,400,{ok:false,error:"Invalid table or rows; batches are limited to 500 rows"});return;}
      const cols=importColumns[table];const client=await pool.connect();let imported=0;
      try{
        await client.query("BEGIN");
        for(const row of rows){
          const selected=cols.filter(c=>Object.hasOwn(row,c));
          if(table==="injuries"&&!selected.includes("is_admin_only")) selected.push("is_admin_only");
          if(!selected.length)continue;
          const values=selected.map(c=>{
            let v=row[c];
            if(table==="injuries"&&c==="is_active")v=!!Number(v);
            if(table==="injuries"&&c==="is_admin_only")v=(row.source==="fpl")||!!v;
            if(table==="context_news"&&(c==="player_ids"||c==="team_ids")&&Array.isArray(v))v=JSON.stringify(v);
            return v===undefined?null:v;
          });
          const placeholders=selected.map((_,i)=>"$"+(i+1)).join(",");
          const updates=selected.filter(c=>!["id","fpl_id","team_id","url","cache_key","source","source_key","player_id"].includes(c));
          const conflict=table==="injuries"?"(match_key,source)":table==="context_news"?"(url)":table==="teams"?"(team_id)":table==="players"?"(fpl_id)":table==="injury_events"?"(id)":table==="source_cache"?"(cache_key)":table==="source_state"?"(source)":table==="context_cache"?"(cache_key)":table==="context_source_state"?"(source_key)":table==="context_watch"?"(player_id)":table==="player_history_cache"?"(player_id)":null;
          const sql=`INSERT INTO ${table}(${selected.join(",")}) VALUES(${placeholders})${conflict?" ON CONFLICT "+conflict+" DO NOTHING":""}`;
          await client.query(sql,values);imported++;
        }
        await client.query("COMMIT");
      }catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
      if(table==="injuries"||table==="injury_events") await pool.query("SELECT setval(pg_get_serial_sequence($1,'id'),GREATEST(COALESCE((SELECT MAX(id) FROM "+table+"),1),1),true)",[table]);
      send(res,200,{ok:true,table,received:rows.length,processed:imported});return;
    }
    if(req.method==="POST"&&url.pathname==="/admin/refresh"){
      if(!authorized(req)){send(res,401,{ok:false,error:"Unauthorized"});return;}
      send(res,202,{ok:true,accepted:true});void refreshAll().catch(e=>console.error("Manual refresh failed",e));return;
    }
    send(res,404,{ok:false,error:"Not found"});
  } catch(e) {
    console.error(e);send(res,500,{ok:false,error:e instanceof Error?e.message:String(e)});
  }
});
await initDb();
server.listen(PORT,"0.0.0.0",()=>console.log(`FPL Intelligence API listening on ${PORT}`));
process.on("SIGTERM",()=>{server.close(()=>void closeDb());});
process.on("SIGINT",()=>{server.close(()=>void closeDb());});
