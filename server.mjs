import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {handler,send} from './lib/http.mjs';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path.startsWith('/api/'))return await handler(req,res,path);
  if(!['GET','HEAD'].includes(req.method))return send(res,405,{error:'method'});
  let file=resolve(root,'.'+decodeURIComponent(path)); if(file!==root.slice(0,-1)&&!file.startsWith(root))return send(res,403,{error:'path'});
  if((await stat(file)).isDirectory())file=resolve(file,'index.html');
  const bytes=await readFile(file);res.setHeader('content-type',types[extname(file)]||'application/octet-stream');res.setHeader('x-content-type-options','nosniff');res.end(req.method==='HEAD'?undefined:bytes);
 }catch(e){return send(res,e.code==='ENOENT'?404:500,{error:e.code==='ENOENT'?'not_found':'internal_error'});}
});
const port=Number(process.env.PORT||8000),host=process.env.HOST||'0.0.0.0';server.listen(port,host,()=>console.log('OpsEvidence listening on '+port));
