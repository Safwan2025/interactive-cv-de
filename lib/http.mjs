import {analyze,diagnostics,evaluate,cases} from './engine.mjs';
const rate=new Map(); // Secondary per-process guard; provider project budget is global.
function throttle(ip){
 const minute=Math.floor(Date.now()/60000),key=String(ip||'unknown').slice(0,128);
 if(rate.size>2000)rate.clear();
 let entry=rate.get(key);if(!entry||entry.minute!==minute)entry={minute,count:0};
 entry.count++;rate.set(key,entry);return entry.count<=8;
}
export function send(res,status,value){res.statusCode=status;res.setHeader('content-type','application/json; charset=utf-8');res.setHeader('cache-control','no-store');res.setHeader('x-content-type-options','nosniff');res.end(JSON.stringify(value));}
async function bodyOf(req){
 if(req.body!==undefined){const s=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(s.length>4096)throw Error('body');return JSON.parse(s);}
 let b='';for await(const chunk of req){b+=chunk;if(b.length>4096)throw Error('body');}return JSON.parse(b);
}
export async function handler(req,res,path){
 if(path==='/api/health'&&req.method==='GET')return send(res,200,diagnostics());
 if(path==='/api/cases'&&req.method==='GET')return send(res,200,cases);
 if(path==='/api/evaluate'&&req.method==='GET')return send(res,200,evaluate());
 if(path!=='/api/analyze')return send(res,404,{error:'not_found'});
 if(req.method!=='POST')return send(res,405,{error:'method_not_allowed'});
 if(!String(req.headers['content-type']||'').includes('application/json'))return send(res,415,{error:'unsupported_media'});
 let body;try{body=await bodyOf(req);}catch{return send(res,400,{error:'invalid_body'});}
 if(body?.mode==='live'&&!throttle(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress))return send(res,429,{state:'blocked',code:'RATE_LIMIT'});
 const result=await analyze(body);return send(res,result.status,result.payload);
}
