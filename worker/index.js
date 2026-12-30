const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const permitted=/^(categories|categories\/[a-z0-9-]+\/rankings|entities\/search|entities\/[a-z0-9-]+\/overview)$/i;
export default {
 async fetch(request,env){
  const u=new URL(request.url);
  if(u.pathname==='/api/status') return json({configured:!!env.GENRANK_API_KEY});
  if(u.pathname==='/api/genrank'){
   if(request.method!=='POST')return json({error:'Method not allowed'},405);
   if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Invalid origin'},403);
   let args;try{args=await request.json()}catch{return json({error:'Invalid input'},400)};
   const path=String(args.path||'');
   if(!permitted.test(path))return json({error:'Invalid path'},400);
   const key=String(env.GENRANK_API_KEY||request.headers.get('X-GenRank-Key')||'');
   if(!key.startsWith('grk_')||key.length>300)return json({error:'GenRank API 키가 필요합니다.'},401);
   let lang=['ko','en','ja'].includes(args.language)?args.language:'ko';
   const url=new URL('https://www.genrank.com/api/v2/'+path);
   url.searchParams.set('language',lang);
   if(args.q&&['categories','entities/search'].includes(path))url.searchParams.set('q',String(args.q).slice(0,100));
   if(path.endsWith('/rankings'))url.searchParams.set('limit','100');
   if(path==='entities/search')url.searchParams.set('limit','20');
   if(path==='categories')url.searchParams.set('limit','1000');
   try {
    const response=await fetch(url,{headers:{Authorization:'Bearer '+key,Accept:'application/json'},redirect:'error'});
    const data=await response.json().catch(()=>({error:'GenRank 응답을 읽을 수 없어요.'}));
    return json(data,response.status);
   } catch {return json({error:'GenRank 서버와 연결하지 못했습니다. 잠시 뒤 다시 시도하세요.'},502)}
  }
  if(request.method!=='GET'&&request.method!=='HEAD')return json({error:'Method not allowed'},405);
  const asset=assets[u.pathname];if(!asset)return new Response('Not found',{status:404});
  return new Response(request.method==='HEAD'?null:asset.body,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; object-src 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com"}});
 }
};
