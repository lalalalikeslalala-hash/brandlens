import './build.mjs';
import http from 'node:http';
import worker from '../dist/server/index.js';
const port=Number(process.env.PORT)||3000;
const server=http.createServer(async(req,res)=>{try{
 if(req.url==='/__mobile-qa'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end('<!doctype html><html lang="ko"><meta charset="utf-8"><title>BrandLens 모바일 QA</title><style>body{margin:0;background:#111827;display:grid;min-height:100vh;place-items:center}iframe{width:390px;height:844px;max-width:100vw;border:0;background:#fff;box-shadow:0 12px 40px #0007}</style><iframe title="390px 모바일 화면" src="/"></iframe></html>');return;
 }
const chunks=[];for await(const c of req) chunks.push(c); const body=Buffer.concat(chunks);const r=await worker.fetch(new Request('http://localhost:'+port+req.url,{method:req.method,headers:req.headers,...(body.length?{body}:{})}),process.env,{});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('Application error')}});
server.listen(port,'0.0.0.0',()=>console.log('BrandLens dev server '+port));
