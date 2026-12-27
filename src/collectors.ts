import { pool } from "./db.js";

type Player = { id:number; first_name:string; second_name:string; web_name:string; team:number; club:string; element_type:number };
type Feed = { key:string; label:string; url:string; group:string; type:"official"|"reporter"|"aggregator"|"community" };
type EvidenceGrade = "A"|"B"|"C"|"D";
const FPL = "https://fantasy.premierleague.com/api";
const feeds:Feed[] = [
  {key:"bbc-pl",label:"BBC Sport · Premier League",url:"https://feeds.bbci.co.uk/sport/football/premier-league/rss.xml",group:"bbc",type:"reporter"},
  {key:"sky-football",label:"Sky Sports · Football",url:"https://www.skysports.com/rss/11095",group:"sky",type:"reporter"},
  {key:"guardian-pl",label:"The Guardian · Premier League",url:"https://www.theguardian.com/football/premierleague/rss",group:"guardian",type:"reporter"},
  {key:"ffs-fpl",label:"Fantasy Football Scout · FPL",url:"https://www.fantasyfootballscout.co.uk/tag/fantasy-premier-league/feed/",group:"ffs",type:"aggregator"},
  {key:"ffc",label:"Fantasy Football Community",url:"https://fantasyfootballcommunity.com/feed/",group:"ffc",type:"aggregator"},
];
const INJURY = /\b(injur(?:y|ed|ies)|ruled out|out for|sidelined|hamstring|ankle|knee|groin|calf|fracture|surgery|illness|unavailable|fitness test|doubtful|knock|setback|scan)\b/i;
const OUT = /\b(ruled out|will miss|set to miss|out for|out until|sidelined|unavailable|will not play|won't play|season-ending|undergo(?:es|ing)? surgery|fracture|rupture|torn)\b/i;
const RETURN = /\b(back in training|back to training|available again|returned to action|fully fit|recovered|back in contention|available for selection)\b/i;
const ROTATION = /\b(rested|resting|rotation|rotate|minutes managed|managed minutes|freshen up|fatigue|unlikely to start|not expected to start)\b/i;
const STRONG_ROTATION = /\b(will be rested|expected to be rested|set to be rested|will rotate|plans to rotate|unlikely to start|not expected to start|minutes will be managed)\b/i;
const ROLE = /\b(more advanced role|playing as a striker|centre forward|center forward|number 9|false nine|moved into midfield|wing.?back|inverted full.?back|penalty taker|corner duties|set.?piece taker)\b/i;
const DISCIPLINE = /\b(suspended|suspension|ban|red card|yellow card accumulation)\b/i;
const MANAGER = /\b(manager|head coach|press conference|said|says|revealed|confirmed|told reporters)\b/i;
const WOMENS = /\b(women'?s|wsl|women football|female football)\b/i;
const norm = (v:unknown) => String(v??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[øØ]/g,"o").replace(/[æÆ]/g,"ae").replace(/[åÅ]/g,"a").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
const now = () => new Date().toISOString();
const clean = (s:string) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/\s+/g," ").trim();
const tag = (s:string,n:string) => clean((s.match(new RegExp("<(?:[\\w.-]+:)?" + n + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?" + n + "\\s*>","i"))||[])[1]||"");
async function fetchText(url:string,headers:Record<string,string>={}) {
  const r=await fetch(url,{headers:{"user-agent":"FPL-Intelligence/1.0 (+https://github.com/casperdonau/Fpl-Intelligence)",...headers},signal:AbortSignal.timeout(20000),cache:"no-store"});
  const body=await r.text();
  if(!r.ok) throw new Error(`HTTP ${r.status}: ${body.slice(0,160)}`);
  return {body,status:r.status,contentType:r.headers.get("content-type")||""};
}
function parseFeed(xml:string) {
  const entries=[...(xml.match(/<(?:[\w.-]+:)?item\b[^>]*>[\s\S]*?<\/(?:[\w.-]+:)?item\s*>/gi)||[]),...(xml.match(/<(?:[\w.-]+:)?entry\b[^>]*>[\s\S]*?<\/(?:[\w.-]+:)?entry\s*>/gi)||[])];
  return entries.map(item=>{
    const href=(item.match(/<(?:[\w.-]+:)?link\b[^>]*href=["']([^"']+)/i)||[])[1]||"";
    const rawUrl=tag(item,"link")||href||tag(item,"guid")||tag(item,"id");
    const rawDate=tag(item,"pubDate")||tag(item,"published")||tag(item,"updated");
    const date=rawDate?new Date(rawDate):null;
    return {title:tag(item,"title"),description:tag(item,"description")||tag(item,"summary")||tag(item,"content"),url:rawUrl,publishedAt:date&&!Number.isNaN(date.getTime())?date.toISOString():null};
  }).filter(x=>x.title&&/^https?:\/\//i.test(x.url));
}
function playerMentions(text:string,players:Player[]) {
  const t=" "+norm(text)+" ";
  return players.filter(p=>{
    const full=norm(p.first_name+" "+p.second_name), web=norm(p.web_name);
    return (full.length>4&&t.includes(" "+full+" ")) || (web.length>=7&&players.filter(q=>norm(q.web_name)===web).length===1&&t.includes(" "+web+" "));
  });
}
function sentenceFor(text:string, player:Player, pattern:RegExp) {
  const full=norm(player.first_name+" "+player.second_name), web=norm(player.web_name);
  return text.split(/(?<=[.!?])\s+/).some(sentence=>{
    const s=" "+norm(sentence)+" ";
    return pattern.test(sentence)&&((full.length>4&&s.includes(" "+full+" "))||(web.length>=7&&s.includes(" "+web+" ") ));
  });
}
function gradeFor(feed:Feed,item:{title:string;description:string},isSpeculative:boolean):EvidenceGrade {
  const text=item.title+" "+item.description;
  if(isSpeculative || feed.type==="community") return "D";
  if(feed.type==="official" && /club statement|confirmed by the club|official statement/i.test(text)) return "A";
  if(feed.type==="reporter" && /confirmed|ruled out|will miss|available again|back in training/i.test(text)) return "B";
  return "C";
}
function categoryFor(text:string, player:Player) {
  if(RETURN.test(text)) return "availability-return";
  if(INJURY.test(text)) return "availability";
  if(DISCIPLINE.test(text)) return "disciplinary";
  if(sentenceFor(text,player,STRONG_ROTATION)) return "rotation-risk";
  if(sentenceFor(text,player,ROTATION)) return "rotation-watch";
  if(sentenceFor(text,player,ROLE)) return "role-change";
  if(MANAGER.test(text)) return "manager-news";
  return "team-news";
}
async function setSource(source:string,ok:boolean,count:number,status:number|null,error:string|null,duration:number) {
  await pool.query(`INSERT INTO source_state(source,last_attempt_at,last_success_at,last_error,items_count,last_http_status,duration_ms)
    VALUES($1,now(),CASE WHEN $2 THEN now() ELSE NULL END,$3,$4,$5,$6)
    ON CONFLICT(source) DO UPDATE SET last_attempt_at=now(),last_success_at=COALESCE(EXCLUDED.last_success_at,source_state.last_success_at),last_error=EXCLUDED.last_error,items_count=EXCLUDED.items_count,last_http_status=COALESCE(EXCLUDED.last_http_status,source_state.last_http_status),duration_ms=EXCLUDED.duration_ms`,
    [source,ok,error,count,status,duration]);
  await pool.query(`INSERT INTO context_source_state(source_key,source_label,last_attempt_at,last_success_at,last_error,item_count,http_status,duration_ms)
    VALUES($1,$1,now(),CASE WHEN $2 THEN now() ELSE NULL END,$3,$4,$5,$6)
    ON CONFLICT(source_key) DO UPDATE SET last_attempt_at=now(),last_success_at=COALESCE(EXCLUDED.last_success_at,context_source_state.last_success_at),last_error=EXCLUDED.last_error,item_count=EXCLUDED.item_count,http_status=COALESCE(EXCLUDED.http_status,context_source_state.http_status),duration_ms=EXCLUDED.duration_ms`,
    [source,ok,error,count,status,duration]);
}
async function syncRoster() {
  const start=Date.now();
  try {
    const {body,status}=await fetchText(FPL+"/bootstrap-static/",{accept:"application/json"});
    const data=JSON.parse(body);
    if(!Array.isArray(data.elements)||!Array.isArray(data.teams)) throw new Error("Unexpected FPL bootstrap schema");
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      for(const t of data.teams) await client.query(`INSERT INTO teams(team_id,name,short_name,updated_at) VALUES($1,$2,$3,now()) ON CONFLICT(team_id) DO UPDATE SET name=EXCLUDED.name,short_name=EXCLUDED.short_name,updated_at=now()`,[t.id,t.name,t.short_name]);
      const teams=new Map<number,string>(data.teams.map((t:any):[number,string]=>[Number(t.id),String(t.name)]));
      for(const p of data.elements) {
        const club=String(teams.get(Number(p.team))||"Unknown");
        // FPL status/news are deliberately not ingested as injury or availability evidence.
        await client.query(`INSERT INTO players(fpl_id,first_name,second_name,web_name,team_id,club,club_norm,element_type,status,news,updated_at)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,'a','',now())
          ON CONFLICT(fpl_id) DO UPDATE SET first_name=EXCLUDED.first_name,second_name=EXCLUDED.second_name,web_name=EXCLUDED.web_name,team_id=EXCLUDED.team_id,club=EXCLUDED.club,club_norm=EXCLUDED.club_norm,element_type=EXCLUDED.element_type,updated_at=now()`,
          [p.id,p.first_name,p.second_name,p.web_name,p.team,norm(club).replace(/ /g,""),norm(club),p.element_type]);
      }
      await client.query("COMMIT");
    } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
    await setSource("fpl-roster",true,data.elements.length,status,null,Date.now()-start);
    return data.elements.length;
  } catch(e) {
    await setSource("fpl-roster",false,0,null,String(e),Date.now()-start);
    throw e;
  }
}
async function storeEvidence(feed:Feed,item:any,player:Player,category:string) {
  const text=(item.title+" "+item.description).slice(0,1800);
  const isSpeculative=/rumou?r|unconfirmed|could be|may be|might be|reportedly|allegedly/i.test(text);
  const grade=gradeFor(feed,item,isSpeculative);
  const claim=text.slice(0,1000);
  const expiry=new Date(Date.now()+(category.startsWith("availability")?72:120)*3600_000).toISOString();
  await pool.query(`INSERT INTO source_evidence(player_id,player_name,club,claim,claim_type,source_key,source_label,source_url,source_type,independent_group,evidence_grade,published_at,expires_at,raw_payload)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)
    ON CONFLICT DO NOTHING`,
    [player.id,player.first_name+" "+player.second_name,player.club,claim,category,feed.key,feed.label,item.url,feed.type,feed.group,grade,item.publishedAt,expiry,JSON.stringify({title:item.title,description:item.description})]);
  await pool.query(`INSERT INTO context_news(url,title,description,published_at,source_key,source_label,category,player_ids,team_ids,confidence,rationale,auto_rotation_pct,auto_xp,fetched_at,evidence_grade,independent_group,source_type,expires_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,0,now(),$12,$13,$14,$15)
    ON CONFLICT(url) DO UPDATE SET title=EXCLUDED.title,description=EXCLUDED.description,published_at=EXCLUDED.published_at,category=EXCLUDED.category,player_ids=(SELECT json_agg(DISTINCT v)::text FROM (SELECT jsonb_array_elements_text(context_news.player_ids::jsonb) AS v UNION SELECT jsonb_array_elements_text(EXCLUDED.player_ids::jsonb) AS v) ids),team_ids=(SELECT json_agg(DISTINCT v)::text FROM (SELECT jsonb_array_elements_text(context_news.team_ids::jsonb) AS v UNION SELECT jsonb_array_elements_text(EXCLUDED.team_ids::jsonb) AS v) ids),evidence_grade=EXCLUDED.evidence_grade,independent_group=EXCLUDED.independent_group,source_type=EXCLUDED.source_type,expires_at=EXCLUDED.expires_at,fetched_at=now()`,
    [item.url,item.title,item.description,item.publishedAt,feed.key,feed.label,category,JSON.stringify([player.id]),JSON.stringify([player.team]),grade==="A"?"high":grade==="B"?"medium":"low", "Source-scoped player mention; no automatic xP or rotation adjustment.",grade,feed.group,feed.type,expiry]);
  if(category==="availability" && !RETURN.test(text)) {
    const status=OUT.test(text)?"out":"doubt";
    const matchKey="fpl:"+player.id;
    const existing=await pool.query("SELECT * FROM injuries WHERE match_key=$1 AND source=$2",[matchKey,feed.key]);
    if(existing.rowCount) {
      const old=existing.rows[0];
      await pool.query(`UPDATE injuries SET player_name=$1,club=$2,injury_type=$3,status=$4,source_url=$5,last_seen=now(),expires_at=$6,evidence_grade=$7,independent_group=$8,raw_payload=$9 WHERE id=$10`,
        [player.first_name+" "+player.second_name,player.club,claim,status,item.url,expiry,grade,feed.group,JSON.stringify({title:item.title,description:item.description}),old.id]);
      if(old.status!==status) await pool.query(`INSERT INTO injury_events(match_key,player_name,club,event_type,old_status,new_status,old_injury_type,new_injury_type,source,source_url,observed_at,raw_payload)
        VALUES($1,$2,$3,'status_change',$4,$5,$6,$7,$8,$9,now(),$10)`,
        [matchKey,player.first_name+" "+player.second_name,player.club,old.status,status,old.injury_type,claim,feed.key,item.url,JSON.stringify({grade})]);
    } else {
      await pool.query(`INSERT INTO injuries(match_key,player_name,player_name_norm,club,club_norm,injury_type,injury_norm,status,source,source_url,first_seen,last_seen,raw_payload,is_active,evidence_grade,independent_group,claim_type,source_published_at,expires_at)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now(),now(),$11,true,$12,$13,'availability',$14,$15)
        ON CONFLICT(match_key,source) DO NOTHING`,
        [matchKey,player.first_name+" "+player.second_name,norm(player.first_name+" "+player.second_name),player.club,norm(player.club),claim,norm(claim),status,feed.key,item.url,JSON.stringify({title:item.title,description:item.description}),grade,feed.group,item.publishedAt,expiry]);
      await pool.query(`INSERT INTO injury_events(match_key,player_name,club,event_type,new_status,new_injury_type,source,source_url,observed_at,raw_payload)
        VALUES($1,$2,$3,'new_injury',$4,$5,$6,$7,now(),$8)`,
        [matchKey,player.first_name+" "+player.second_name,player.club,status,claim,feed.key,item.url,JSON.stringify({grade})]);
    }
  }
}
async function collectFeed(feed:Feed) {
  const start=Date.now();
  try {
    const {body,status}=await fetchText(feed.url,{accept:"application/rss+xml, application/atom+xml, application/xml, text/xml"});
    const items=parseFeed(body);
    const roster=await pool.query("SELECT fpl_id AS id,first_name,second_name,web_name,team_id AS team,club,element_type FROM players");
    const players:Player[]=roster.rows;
    let stored=0;
    for(const item of items) {
      const combined=item.title+" "+item.description+" "+item.url;
      if(WOMENS.test(combined)) continue;
      const mentioned=playerMentions(item.title+" "+item.description,players);
      for(const player of mentioned) {
        const category=categoryFor(item.title+" "+item.description,player);
        if(category==="team-news" && !DISCIPLINE.test(combined) && !ROLE.test(combined) && !ROTATION.test(combined) && !MANAGER.test(combined)) continue;
        await storeEvidence(feed,item,player,category);
        stored++;
      }
    }
    await setSource(feed.key,true,stored,status,null,Date.now()-start);
    return stored;
  } catch(e) {
    await setSource(feed.key,false,0,null,String(e),Date.now()-start);
    throw e;
  }
}
async function collectPremierInjuries() {
  const start=Date.now(),source="premierinjuries";
  try {
    const url=process.env.PREMIER_INJURIES_URL||"https://www.premierinjuries.com/injury-table.php";
    const {body,status}=await fetchText(url,{accept:"text/html"});
    if(/cloudflare|verify you are human|access denied|captcha/i.test(body.slice(0,10000))) throw new Error("Premier Injuries blocked the direct request");
    const players=(await pool.query("SELECT fpl_id AS id,first_name,second_name,web_name,team_id AS team,club,element_type FROM players")).rows as Player[];
    const rows=[...body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>m[1]);
    let stored=0;
    for(const row of rows) {
      const cells=[...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>clean(m[1]));
      if(cells.length<3) continue;
      const text=cells.join(" | ");
      const matches=players.filter(p=>norm(p.first_name+" "+p.second_name)===norm(cells[0]) || (norm(p.web_name)===norm(cells[0]) && players.filter(q=>norm(q.web_name)===norm(cells[0])).length===1));
      if(matches.length!==1) continue;
      const player=matches[0];
      const reason=cells.slice(1).join(" · ").slice(0,500);
      if(!INJURY.test(reason) && !/personal issue|illness|fitness/i.test(reason)) continue;
      const status=OUT.test(reason)?"out":"doubt";
      const key="fpl:"+player.id;
      const returnCell=cells.find(c=>/\b(20\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))/i.test(c));
      const expiry=new Date(Date.now()+48*3600_000).toISOString();
      const raw=JSON.stringify({cells,source:"Premier Injuries"});
      const old=await pool.query("SELECT id,status,injury_type FROM injuries WHERE match_key=$1 AND source=$2",[key,source]);
      if(old.rowCount) await pool.query(`UPDATE injuries SET injury_type=$1,injury_norm=$2,status=$3,expected_return=$4,source_url=$5,last_seen=now(),raw_payload=$6,is_active=true,evidence_grade='B',independent_group='premierinjuries',expires_at=$7 WHERE id=$8`,
        [reason,norm(reason),status,returnCell||null,url,raw,expiry,old.rows[0].id]);
      else {
        await pool.query(`INSERT INTO injuries(match_key,player_name,player_name_norm,club,club_norm,injury_type,injury_norm,status,expected_return,source,source_url,first_seen,last_seen,raw_payload,is_active,evidence_grade,independent_group,claim_type,expires_at)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,now(),now(),$12,true,'B','premierinjuries','availability',$13) ON CONFLICT DO NOTHING`,
          [key,player.first_name+" "+player.second_name,norm(player.first_name+" "+player.second_name),player.club,norm(player.club),reason,norm(reason),status,returnCell||null,source,url,raw,expiry]);
        await pool.query(`INSERT INTO injury_events(match_key,player_name,club,event_type,new_status,new_injury_type,source,source_url,observed_at,raw_payload)
          VALUES($1,$2,$3,'new_injury',$4,$5,$6,$7,now(),$8)`,
          [key,player.first_name+" "+player.second_name,player.club,status,reason,source,url,JSON.stringify({grade:"B"})]);
      }
      stored++;
    }
    if(stored===0) throw new Error("Premier Injuries returned no matched player rows; existing records were kept.");
    if(stored>=5) await pool.query("UPDATE injuries SET is_active=false,last_seen=now() WHERE source=$1 AND is_active=true AND last_seen < now()-interval '3 hours'",[source]);
    await setSource(source,true,stored,status,null,Date.now()-start);
    return stored;
  } catch(e) {
    await setSource(source,false,0,null,String(e),Date.now()-start);
    throw e;
  }
}
async function collectX() {
  const token=process.env.X_BEARER_TOKEN?.trim();
  const start=Date.now(),source="x-search";
  if(!token) { await setSource(source,false,0,null,"Optional source not configured: X_BEARER_TOKEN",0); return 0; }
  try {
    const trusted=new Set((process.env.X_TRUSTED_HANDLES||"").split(",").map(x=>x.trim().replace(/^@/,"").toLowerCase()).filter(Boolean));
    const queryText='(injury OR injured OR doubtful OR training OR rested OR rotation OR available OR unavailable OR fitness) ("Premier League" OR EPL) -is:retweet';
    const url="https://api.x.com/2/tweets/search/recent?query="+encodeURIComponent(queryText)+"&max_results=100&tweet.fields=created_at,author_id,conversation_id&expansions=author_id&user.fields=username,verified";
    const {body,status}=await fetchText(url,{authorization:"Bearer "+token,accept:"application/json"});
    const payload=JSON.parse(body),authors=new Map<string,any>((payload.includes?.users||[]).map((u:any):[string,any]=>[String(u.id),u]));
    const roster=(await pool.query("SELECT fpl_id AS id,first_name,second_name,web_name,team_id AS team,club,element_type FROM players")).rows as Player[];
    let stored=0;
    for(const post of payload.data||[]) {
      const author=authors.get(String(post.author_id)),handle=String(author?.username||"unknown").toLowerCase();
      const isTrusted=trusted.has(handle);
      const feed:Feed={key:"x:"+handle,label:"X · @"+handle,url:"https://x.com/"+handle+"/status/"+post.id,group:"x:"+handle,type:isTrusted?"reporter":"community"};
      const item={title:String(post.text||""),description:"",url:feed.url,publishedAt:post.created_at||null};
      if(WOMENS.test(item.title)) continue;
      for(const player of playerMentions(item.title,roster)) {
        const category=categoryFor(item.title,player);
        if(!["availability","availability-return","disciplinary","rotation-risk","rotation-watch","role-change","manager-news"].includes(category)) continue;
        await storeEvidence(feed,item,player,category);stored++;
      }
    }
    await setSource(source,true,stored,status,null,Date.now()-start);
    return stored;
  } catch(e) { await setSource(source,false,0,null,String(e),Date.now()-start); throw e; }
}
async function collectBluesky() {
  const start=Date.now(),source="bluesky-search";
  try {
    const trusted=new Set((process.env.BLUESKY_TRUSTED_HANDLES||"").split(",").map(x=>x.trim().replace(/^@/,"").toLowerCase()).filter(Boolean));
    const queries=["Premier League injury","Premier League training","Premier League rotation"];
    const posts=new Map<string,any>();
    for(const q of queries) {
      const url="https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?q="+encodeURIComponent(q)+"&limit=100";
      const {body}=await fetchText(url,{accept:"application/json"});
      for(const p of JSON.parse(body).posts||[]) posts.set(String(p.uri),p);
    }
    const roster=(await pool.query("SELECT fpl_id AS id,first_name,second_name,web_name,team_id AS team,club,element_type FROM players")).rows as Player[];
    let stored=0;
    for(const post of posts.values()) {
      const handle=String(post.author?.handle||"unknown").toLowerCase();
      const isTrusted=trusted.has(handle),rkey=String(post.uri||"").split("/").pop();
      const text=String(post.record?.text||"");
      const feed:Feed={key:"bluesky:"+handle,label:"Bluesky · @"+handle,url:"https://bsky.app/profile/"+handle+"/post/"+rkey,group:"bluesky:"+handle,type:isTrusted?"reporter":"community"};
      const item={title:text,description:"",url:feed.url,publishedAt:post.record?.createdAt||post.indexedAt||null};
      if(WOMENS.test(text)) continue;
      for(const player of playerMentions(text,roster)) {
        const category=categoryFor(text,player);
        if(!["availability","availability-return","disciplinary","rotation-risk","rotation-watch","role-change","manager-news"].includes(category)) continue;
        await storeEvidence(feed,item,player,category);stored++;
      }
    }
    await setSource(source,true,stored,200,null,Date.now()-start);
    return stored;
  } catch(e) { await setSource(source,false,0,null,String(e),Date.now()-start); throw e; }
}
export async function refreshAll() {
  const started=Date.now(),results:{source:string;ok:boolean;records:number;error?:string}[]=[];
  try {
    const n=await syncRoster(); results.push({source:"fpl-roster",ok:true,records:n});
  } catch(e) { results.push({source:"fpl-roster",ok:false,records:0,error:String(e)}); }
  try {
    const n=await collectPremierInjuries(); results.push({source:"premierinjuries",ok:true,records:n});
  } catch(e) { results.push({source:"premierinjuries",ok:false,records:0,error:String(e)}); }
  for(const feed of feeds) {
    try { const n=await collectFeed(feed); results.push({source:feed.key,ok:true,records:n}); }
    catch(e) { results.push({source:feed.key,ok:false,records:0,error:String(e)}); }
  }
  try { const n=await collectX(); results.push({source:"x-search",ok:true,records:n}); }
  catch(e) { results.push({source:"x-search",ok:false,records:0,error:String(e)}); }
  try { const n=await collectBluesky(); results.push({source:"bluesky-search",ok:true,records:n}); }
  catch(e) { results.push({source:"bluesky-search",ok:false,records:0,error:String(e)}); }
  await pool.query("UPDATE injuries SET is_active=false WHERE is_active=true AND expires_at IS NOT NULL AND expires_at < now()");
  await pool.query("UPDATE context_news SET category=category WHERE expires_at IS NULL OR expires_at > now()");
  const result={ok:results.some(r=>r.ok),partialFailures:results.filter(r=>!r.ok).map(r=>({source:r.source,error:r.error})),startedAt:new Date(started).toISOString(),durationMs:Date.now()-started,sources:results};
  console.log(JSON.stringify(result));
  return result;
}
