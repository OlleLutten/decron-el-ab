import http from 'node:http';
import { readFile, mkdir, appendFile } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || '/data';
const PUBLIC = resolve('public');
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.txt':'text/plain; charset=utf-8' };
const recent = new Map();
const json = (res, code, body) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(body)); };
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const server = http.createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' https://images.unsplash.com; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
  if(req.url === '/api/health') return json(res,200,{ok:true});
  if(req.url === '/api/quote' && req.method === 'POST'){
    const ip = req.socket.remoteAddress || 'unknown', now=Date.now();
    if((recent.get(ip)||0) > now-60000) return json(res,429,{error:'Vänta en minut innan du skickar igen.'});
    if(Number(req.headers['content-length']||0)>16000) return json(res,413,{error:'För stort meddelande.'});
    let raw='';
    try { for await (const chunk of req){ raw+=chunk.toString(); if(raw.length>16000) throw Error('size'); } }
    catch { return json(res,413,{error:'För stort meddelande.'}); }
    let body;
    try { body=JSON.parse(raw); } catch { return json(res,400,{error:'Ogiltig förfrågan.'}); }
    if(body.website) return json(res,200,{success:true});
    const q={id:randomUUID(),receivedAt:new Date().toISOString(),name:clean(body.name,120),email:clean(body.email,180),phone:clean(body.phone,40),service:clean(body.service,100),location:clean(body.location,160),message:clean(body.message,2500),consent:body.consent===true};
    if(!q.name || !q.message || (!q.email && !q.phone) || (q.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.email)) || !q.consent)
      return json(res,400,{error:'Kontrollera obligatoriska fält och samtycke.'});
    try {
      await mkdir(DATA_DIR,{recursive:true});
      await appendFile(join(DATA_DIR,'offerter.jsonl'),JSON.stringify(q)+'\n',{mode:0o600});
      recent.set(ip,now); if(recent.size>2000) recent.clear();
      return json(res,201,{success:true,id:q.id});
    } catch(e) { console.error('Quote storage failed',e); return json(res,500,{error:'Kunde inte spara förfrågan. Försök igen.'}); }
  }
  if(req.method!=='GET' && req.method!=='HEAD') return json(res,405,{error:'Metoden stöds inte.'});
  let pathname;
  try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { return json(res,400,{error:'Ogiltig sökväg.'}); }
  if(pathname.startsWith('/api/')) return json(res,404,{error:'Hittades inte.'});
  const path=resolve(PUBLIC,'.'+(pathname==='/'?'/index.html':pathname));
  if(path!==PUBLIC && !path.startsWith(PUBLIC+sep)) return json(res,403,{error:'Förbjuden sökväg.'});
  try {
    const content=await readFile(path);
    res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':extname(path)==='.html'?'no-cache':'public, max-age=3600'});
    res.end(req.method==='HEAD'?undefined:content);
  } catch { return json(res,404,{error:'Sidan hittades inte.'}); }
});
server.listen(PORT,'0.0.0.0',()=>console.log('Decron EL listening on :'+PORT));
