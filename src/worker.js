export default{async fetch(req,env){const u=new URL(req.url);
if(u.pathname==="/manifest.json")return Response.json({name:"oob 댄스앱",short_name:"댄스앱",start_url:"/",display:"standalone",background_color:"#fff7f9",theme_color:"#7b1e3b",icons:[{src:"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💃</text></svg>",sizes:"any",type:"image/svg+xml"}]});
if(u.pathname==="/sw.js")return new Response("self.addEventListener('fetch',e=>{})",{headers:{"content-type":"text/javascript"}});
return env.ASSETS.fetch(req)}};
