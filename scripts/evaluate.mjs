import {evaluate} from '../lib/retrieval.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const r=evaluate();mkdirSync('reports',{recursive:true});writeFileSync('reports/retrieval-evaluation.json',JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({top1:r.hitRate,abstention:r.abstentionRate,durationMs:r.durationMs,passed:r.passed}));if(!r.passed)process.exitCode=1;
