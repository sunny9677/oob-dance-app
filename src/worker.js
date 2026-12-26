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
export default{async fetch(req,env){const u=new URL(req.url);
if(u.pathname==="/api/parties")return parties();
if(u.pathname==="/manifest.json")return Response.json({name:"oob 댄스앱",short_name:"댄스앱",start_url:"/",display:"standalone",background_color:"#fff7f9",theme_color:"#7b1e3b",icons:[{src:"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💃</text></svg>",sizes:"any",type:"image/svg+xml"}]});
if(u.pathname==="/sw.js")return new Response("self.addEventListener('fetch',e=>{})",{headers:{"content-type":"text/javascript"}});
return env.ASSETS.fetch(req)}};
