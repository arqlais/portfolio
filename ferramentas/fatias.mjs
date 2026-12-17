// Prévia em fatias (para páginas muito altas, em que a foto da página inteira deixa imagens em branco).
// Uso: node ferramentas/fatias.mjs /arquitetos/ 1440 pasta-de-saida   (390 = celular)
import { chromium, devices } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [,,rota,larg,saida]=process.argv; const W=+larg;
const SITE=path.resolve('_site');
const T={'.webp':'image/webp','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.html':'text/html; charset=utf-8'};
const srv=http.createServer((q,r)=>{let c=decodeURIComponent(new URL(q.url,'http://x').pathname);if(c.endsWith('/'))c+='index.html';fs.readFile(path.join(SITE,c),(e,d)=>{if(e){r.writeHead(404).end();return}r.writeHead(200,{'Content-Type':T[path.extname(c)]||'application/octet-stream'}).end(d)})});
await new Promise(o=>srv.listen(0,o));const B=`http://localhost:${srv.address().port}`;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const mob=W<700;
const p=await b.newPage({viewport:{width:W,height:mob?844:900},deviceScaleFactor:mob?2:1,isMobile:mob,hasTouch:mob});
await p.goto(B+rota,{waitUntil:'networkidle'});
await p.addStyleTag({content:'.reveal,.reveal-stagger>*{opacity:1!important;transform:none!important}'});
const H=await p.evaluate(()=>document.documentElement.scrollHeight);const vh=mob?844:900;
fs.mkdirSync(saida,{recursive:true});let i=0;
for(let y=0;y<H;y+=vh){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(700);
 if(i===1)await p.addStyleTag({content:'.site-header,.float-wa,.jump{visibility:hidden!important}'});
 await p.screenshot({path:`${saida}/${String(i).padStart(2,'0')}.png`});i++;}
console.log(H,i);await b.close();srv.close();
