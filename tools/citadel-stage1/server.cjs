'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const root = path.resolve(__dirname, '../..');
function start() {
  const scripts = Array.from(fs.readFileSync(path.join(root,'index.html'),'utf8')
    .matchAll(/<script src="\.\/(src\/prototype\/[\w-]+\.js)"/g),m=>m[1])
    .filter(src=>!/(startup-diagnostics|app|pixi-experimental)\.js/.test(src));
  const html = '<!DOCTYPE html><title>Citadel of Ashes · Stage 1</title><style>body{margin:0;overflow:hidden;background:#16131b}canvas{width:100vw;height:100vh;touch-action:none}</style><canvas id="world"></canvas>'+
    scripts.concat(['plan','architecture','study'].map(n=>'tools/citadel-stage1/'+n+'.js'))
      .map(src=>'<script src="/'+src+'"></script>').join('');
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost').pathname;
    if(url==='/'){res.setHeader('Content-Type','text/html');res.end(html);return}
    const f=path.resolve(root,'.'+url);
    if(!f.startsWith(root+'/')||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()||
        !/^\/(src\/prototype|tools\/citadel-stage1|assets)\//.test(url)){
      res.writeHead(404);res.end();return;
    }
    if(f.endsWith('.js'))res.setHeader('Content-Type','text/javascript');
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server)));
}
if(require.main===module)start().then(s=>console.log('http://127.0.0.1:'+s.address().port));
module.exports=start;
