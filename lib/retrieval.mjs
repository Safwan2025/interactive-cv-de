import {readFileSync} from 'node:fs';
import {cases} from './catalog.mjs';
export const corpus=JSON.parse(readFileSync(new URL('../knowledge/corpus.json',import.meta.url),'utf8'));
const STOP=new Set('a an the this that these those to of in on for with is are be by and or as it its from how what can do does when will you your i we der die das dem den des ein eine und oder zu mit von wie was kann ich im am bei ist sind werden wird auf für durch'.split(' '));
export function tokens(text){return (String(text).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').match(/[a-z0-9][a-z0-9-]*/g)||[]).filter(t=>t.length>1&&!STOP.has(t));}
const rows=corpus.chunks.map(c=>{const words=tokens(c.title+' '+c.section+' '+c.text), frequencies=new Map();for(const t of words)frequencies.set(t,(frequencies.get(t)||0)+1);return {c,words,frequencies}});
const N=rows.length, avg=rows.reduce((s,r)=>s+r.words.length,0)/N,df=new Map();
for(const r of rows)for(const term of r.frequencies.keys())df.set(term,(df.get(term)||0)+1);
const dictionary=[[/neustart|startet|wiederhol/i,'restart restarting'],[/speicher|ressourcen|limit/i,'memory resources limits'],[/erreichbar|verbindung/i,'connection service network'],[/geplant|planung|knoten/i,'scheduling node pending'],[/prüfung|prüf|gesundheit/i,'probe check'],[/fehlgeschlagen|schlägt/i,'failed failure'],[/bereit/i,'readiness ready'],[/ereignis/i,'events'],[/bereitstellung|ausroll/i,'deployment rollout']];
function expand(q){return q+' '+dictionary.filter(([r])=>r.test(q)).map(([,s])=>s).join(' ')}
export function retrieve(question,{caseId,limit=4,minScore=3}={}){
 const c=cases.find(x=>x.id===caseId);
 const terms=[...new Set(tokens(expand(question+' '+(c?.terms||''))))];
 const ranked=rows.map(({c,words,frequencies})=>{let score=0;for(const t of terms){const f=frequencies.get(t)||0;if(!f)continue;const idf=Math.log(1+(N-df.get(t)+.5)/(df.get(t)+.5));score+=idf*(f*2.2)/(f+1.2*(.25+.75*words.length/avg));}return {...c,score:Math.round(score*100)/100};}).filter(r=>r.score>=minScore).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return ranked.slice(0,limit);
}
export function evaluate(){
 const t=performance.now(),rows=cases.map(c=>{const hits=retrieve(c.question.en,{caseId:c.id});const top=hits[0]?.id.split('-')[0]||null;return {id:c.id,name:c.name,expected:c.expected,actual:top,pass:c.expected.includes(top),sources:hits.map(h=>h.id)}});
 const negatives=['sourdough recipe fermentation','Neptune rings astronomical orbit','Wie backe ich einen Apfelkuchen?'].map(q=>({question:q,pass:retrieve(q).length===0}));
 return {rows,negatives,hitRate:rows.filter(r=>r.pass).length/rows.length,abstentionRate:negatives.filter(r=>r.pass).length/negatives.length,durationMs:Math.round((performance.now()-t)*100)/100,passed:rows.every(r=>r.pass)&&negatives.every(r=>r.pass),sourceRevision:corpus.revision,documents:corpus.documents.length,chunks:N};
}
