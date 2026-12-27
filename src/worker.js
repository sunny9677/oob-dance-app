const RSS="https://oob.kr/ds/bbs/rss.php?bo_table=notice1";
function unesc(s){return s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'")}
function strip(s){return unesc(s.replace(/<!\[CDATA\[|\]\]>/g,"").replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim()}
function pick(text,label){const m=text.match(new RegExp(label+"\\s*:\\s*([^●]+)"));return m?m[1].trim():""}
async function parties(){
 const cache=caches.default,key=new Request("https://cache/oob-parties");
 const hit=await cache.match(key); if(hit)return hit;
 try{
  const r=await fetch(RSS,{headers:{"user-agent":"oob-dance-app/1.0"},cf:{cacheTtl:600,cacheEverything:true}});
  if(!r.ok)throw new Error(r.status);
  const xml=await r.text();
  const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,30).map(m=>{
   const b=m[1],g=t=>{const x=b.match(new RegExp("<"+t+">([\\s\\S]*?)</"+t+">"));return x?x[1]:""};
   const desc=strip(g("description"));
   return{title:strip(g("title")),link:unesc(g("link")).replace("http://","https://"),date:strip(g("dc:date")),when:pick(desc,"일시"),place:pick(desc,"장소")};
  }).filter(x=>x.title&&x.link);
  if(!items.length)throw new Error("empty");
  const res=Response.json({ok:true,updated:new Date().toISOString(),items},{headers:{"cache-control":"public,max-age=600"}});
  await cache.put(key,res.clone()); return res;
 }catch(e){return Response.json({ok:false,items:[]},{headers:{"cache-control":"public,max-age=60"}})}
}
async function places(type){
 if(!["academy","hall","club","shop"].includes(type))return Response.json({ok:false,items:[]},{status:400});
 const cache=caches.default,key=new Request("https://cache/oob-places-"+type);
 const hit=await cache.match(key); if(hit)return hit;
 try{
  const r=await fetch("https://oob.kr/ds/app_api.php?type="+type,{headers:{"user-agent":"oob-dance-app/1.0"},cf:{cacheTtl:3600,cacheEverything:true}});
  if(!r.ok)throw new Error(r.status);
  const d=await r.json();
  const items=(d.items||[]).map(x=>({...x,url:(x.url||"").replace("http://","https://")}));
  const res=Response.json({ok:true,type,count:items.length,items},{headers:{"cache-control":"public,max-age=3600"}});
  await cache.put(key,res.clone()); return res;
 }catch(e){return Response.json({ok:false,items:[]},{headers:{"cache-control":"public,max-age=60"}})}
}
async function phone(id){
 if(!/^\d+$/.test(id))return Response.json({ok:false,phone:""},{status:400});
 const cache=caches.default,key=new Request("https://cache/oob-phone-"+id);
 const hit=await cache.match(key); if(hit)return hit;
 try{
  const r=await fetch("https://oob.kr/ds/bbs/board.php?bo_table=map&wr_id="+id,{headers:{"user-agent":"Mozilla/5.0 oob-dance-app/1.0"},cf:{cacheTtl:86400,cacheEverything:true}});
  const h=await r.text();
  const m=h.match(/"telephone"\s*:\s*"([^"]+)"/);
  const res=Response.json({ok:!!m,phone:m?m[1]:""},{headers:{"cache-control":"public,max-age=86400"}});
  await cache.put(key,res.clone()); return res;
 }catch(e){return Response.json({ok:false,phone:""})}
}
async function detail(board,id){
 if(!["map","notice1","competition"].includes(board)||!/^\d+$/.test(id))return Response.json({ok:false},{status:400});
 const cache=caches.default,key=new Request("https://cache/oob-detail-"+board+"-"+id);
 const hit=await cache.match(key); if(hit)return hit;
 try{
  const r=await fetch("https://oob.kr/ds/bbs/board.php?bo_table="+board+"&wr_id="+id,{headers:{"user-agent":"Mozilla/5.0 oob-dance-app/1.0"},cf:{cacheTtl:3600,cacheEverything:true}});
  const h=await r.text();
  const g=re=>{const m=h.match(re);return m?unesc(m[1].replace(/\\u([0-9a-f]{4})/gi,(a,c)=>String.fromCharCode(parseInt(c,16)))).trim():""};
  const desc=g(/"description"\s*:\s*"([^"]+)"/);
  const res=Response.json({ok:true,description:desc,phone:g(/"telephone"\s*:\s*"([^"]+)"/),image:g(/property="og:image" content="([^"]+)"/),when:pick(desc,"일시"),place:pick(desc,"장소"),fee:pick(desc,"회비")||pick(desc,"입장료"),contact:pick(desc,"문의")},{headers:{"cache-control":"public,max-age=3600"}});
  await cache.put(key,res.clone()); return res;
 }catch(e){return Response.json({ok:false})}
}
export default{async fetch(req,env){const u=new URL(req.url);
if(u.pathname==="/api/parties")return parties();
if(u.pathname==="/api/places")return places(u.searchParams.get("type")||"academy");
if(u.pathname==="/api/detail")return detail(u.searchParams.get("board")||"",u.searchParams.get("id")||"");
if(u.pathname==="/api/phone")return phone(u.searchParams.get("id")||"");
if(u.pathname==="/manifest.json")return Response.json({name:"oob 댄스앱",short_name:"댄스앱",start_url:"/",display:"standalone",background_color:"#fff7f9",theme_color:"#7b1e3b",icons:[{src:"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💃</text></svg>",sizes:"any",type:"image/svg+xml"}]});
if(u.pathname==="/sw.js")return new Response("self.addEventListener('fetch',e=>{})",{headers:{"content-type":"text/javascript"}});
return env.ASSETS.fetch(req)}};
