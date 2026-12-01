#!/usr/bin/env node
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {createHash} from 'node:crypto'; import {execFileSync} from 'node:child_process';
const sha=b=>createHash('sha256').update(b).digest('hex'), json=x=>JSON.stringify(x,null,2)+'\n';
const fail=m=>{throw Error(m)};
function parse(argv){
 const o={dates:[],roles:[],ids:[],contains:[],exclude:[],zone:'Europe/Madrid',basis:'created',mode:'threads',source:'export'};
 const multi={date:'dates',role:'roles',id:'ids',contains:'contains',exclude:'exclude'};
 for(let i=0;i<argv.length;i++){let k=argv[i].replace(/^--/,'');if(k==='help'){console.log('See README.md for CLI recipes');process.exit(0)}if(!argv[i].startsWith('--')||i+1>=argv.length)fail('Invalid argument');let v=argv[++i];if(multi[k])o[multi[k]].push(v);else if(['input','out','source','zone','basis','mode','from','to','title','query'].includes(k))o[k]=v;else fail('Unknown option '+k)}
 if(o.query){const q=JSON.parse(fs.readFileSync(o.query,'utf8'));for(const k of Object.keys(q)){if(!['dates','roles','ids','contains','exclude','zone','basis','mode','from','to','title'].includes(k))fail('Unknown query key '+k);o[k]=q[k]}}
 for(const k of Object.values(multi))if(!Array.isArray(o[k])||o[k].some(x=>typeof x!=='string'))fail('Invalid '+k);
 if(!o.input||!o.out||!o.out.endsWith('.zip'))fail('Require --input and --out FILE.zip');
 if(!['export','journal'].includes(o.source)||!['created','updated','message'].includes(o.basis)||!['threads','messages'].includes(o.mode))fail('Invalid source, basis or mode');
 for(const d of [...o.dates,...[o.from,o.to].filter(Boolean)])if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d)fail('Invalid date '+d);
 if(o.from&&o.to&&o.from>o.to)fail('Reversed date range');return o;
}
function instant(x){if(x===null||x===undefined||x==='')return null;const t=typeof x==='number'?new Date(x<1e12?x*1000:x):new Date(x);return Number.isNaN(+t)?null:t.toISOString()}
function day(x,zone){if(!x)return null;const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(x)).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
function load(o){
 const records=[],sources=[];
 const files=fs.statSync(o.input).isDirectory()?fs.readdirSync(o.input).filter(x=>o.source==='journal'?x.endsWith('.conversation.json'):/^conversations(?:-\d+)?\.json$/.test(x)).sort().map(x=>path.join(o.input,x)):[o.input];
 if(!files.length)fail('No input files');
 for(const f of files){const b=fs.readFileSync(f);sources.push({file:path.basename(f),sha256:sha(b)});const d=JSON.parse(b);
 if(o.source==='export'){if(!Array.isArray(d))fail('Expected ChatGPT export array');
 for(const c of d){if(!c.mapping||!(c.id||c.conversation_id))fail('Invalid conversation record');
 const active=new Set();let p=c.current_node;while(p&&c.mapping[p]&&!active.has(p)){active.add(p);p=c.mapping[p].parent}
 const messages=Object.entries(c.mapping).flatMap(([node,n])=>n.message?[{id:n.message.id??node,node,parent:n.parent??null,role:n.message.author?.role??'unknown',at:instant(n.message.create_time),text:(n.message.content?.parts??[]).filter(p=>typeof p==='string').join('\n'),content:n.message.content??null,activeBranch:active.has(node)}]:[]);
 records.push({id:c.conversation_id??c.id,title:c.title??'',created:instant(c.create_time),updated:instant(c.update_time),messages,source:'chatgpt-export',currentNode:c.current_node??null});}
 }else{if(!d.id)fail('Journal missing ID');const messages=(d.attempts??[]).flatMap((a,i)=>typeof a.reply?.text==='string'&&a.reply.text.length?[{id:String(i),role:'assistant',at:instant(a.updatedAt),text:a.reply.text}]:[]);if(!messages.length&&typeof d.reply?.text==='string'&&d.reply.text.length)messages.push({id:'reply',role:'assistant',at:instant(d.updatedAt),text:d.reply.text});
 // Never copy raw owner/token, evidence or connection metadata.
 records.push({id:d.id,title:'',created:instant(d.createdAt),updated:instant(d.updatedAt),messages,source:'host-operational-journal',coverage:'partial; operational IDs/timestamps; prompts unavailable'});}
 }
 const ids=new Map();for(const r of records){if(ids.has(r.id)&&json(ids.get(r.id))!==json(r))fail('Conflicting duplicate '+r.id);ids.set(r.id,r)}return {records:[...ids.values()],sources};
}
function run(o){
 const {records,sources}=load(o);day(new Date().toISOString(),o.zone);
 const hasDate=!!(o.dates.length||o.from||o.to), dateMatch=t=>{if(!hasDate)return true;const d=day(t,o.zone);return !!d&&(!o.dates.length||o.dates.includes(d))&&(!o.from||d>=o.from)&&(!o.to||d<=o.to)};
 const lower=s=>String(s??'').toLocaleLowerCase('en');
 const matching=m=>(!o.roles.length||o.roles.includes(m.role))&&o.contains.every(q=>lower(m.text).includes(lower(q)))&&!o.exclude.some(q=>lower(m.text).includes(lower(q)))&&(o.basis!=='message'||dateMatch(m.at));
 const hasMessage=!!(o.roles.length||o.contains.length||o.exclude.length||o.basis==='message');
 const results=[];
 for(const r of records){if(o.ids.length&&!o.ids.includes(r.id)||o.title&&!lower(r.title).includes(lower(o.title)))continue;if(o.basis!=='message'&&!dateMatch(r[o.basis]))continue;const matches=r.messages.filter(matching);if(hasMessage&&!matches.length)continue;results.push({...r,messages:o.mode==='messages'?matches:r.messages,matchedMessageCount:matches.length})}
 results.sort((a,b)=>(a.created??'').localeCompare(b.created??'')||a.id.localeCompare(b.id));
 const dateCounts={};for(const r of records){const d=day(r.created,o.zone)??'unknown';dateCounts[d]=(dateCounts[d]??0)+1}
 const manifest={schema:'vivim.conversation-query/1',source:o.source,coverage:o.source==='journal'?'PARTIAL operational records, not account history':'SUPPLIED EXPORT ONLY; account completeness and attachment bytes not independently verified',filters:Object.fromEntries(Object.entries(o).filter(([k])=>!['input','out','query'].includes(k))),sourceFiles:sources,inputRecords:records.length,createdDateCounts:dateCounts,selectedRecords:results.length,selectedMessages:results.reduce((n,r)=>n+r.messages.length,0),generatedAt:new Date().toISOString()};
 const out=path.resolve(o.out);if(fs.existsSync(out))fail('Output exists');fs.mkdirSync(path.dirname(out),{recursive:true});const dir=fs.mkdtempSync(path.join(os.tmpdir(),'vivim-query-'));
 try{const data=json(results);manifest.resultsSha256=sha(data);fs.writeFileSync(path.join(dir,'conversations.json'),data);fs.writeFileSync(path.join(dir,'manifest.json'),json(manifest));fs.writeFileSync(path.join(dir,'transcript.txt'),results.map(r=>'=== '+r.title+' ['+r.id+'] ===\n'+r.messages.map(m=>'['+m.role+' '+(m.at??'unknown time')+']\n'+m.text).join('\n\n')).join('\n\n'));
 const crc=b=>{let c=0xffffffff;for(const byte of b){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const local=[],central=[];let offset=0;
 for(const name of ['conversations.json','manifest.json','transcript.txt']){
  const n=Buffer.from(name),b=fs.readFileSync(path.join(dir,name)),sum=crc(b);if(b.length>0xffffffff||offset>0xffffffff)fail('ZIP32 size limit');
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(33,12);h.writeUInt32LE(sum,14);h.writeUInt32LE(b.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(33,14);c.writeUInt32LE(sum,16);c.writeUInt32LE(b.length,20);c.writeUInt32LE(b.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  local.push(h,n,b);central.push(c,n);offset+=h.length+n.length+b.length;
 }
 const cd=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(3,8);end.writeUInt16LE(3,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(offset,16);fs.writeFileSync(out,Buffer.concat([...local,cd,end]),{flag:'wx'});
 const zip=fs.readFileSync(out);let pos=zip.length-22;if(zip.readUInt32LE(pos)!==0x06054b50||zip.readUInt16LE(pos+10)!==3)fail('Invalid ZIP footer');pos=zip.readUInt32LE(pos+16);const verified=new Set();
 for(let i=0;i<3;i++){if(zip.readUInt32LE(pos)!==0x02014b50)fail('Invalid central directory');const size=zip.readUInt32LE(pos+24),length=zip.readUInt16LE(pos+28),lo=zip.readUInt32LE(pos+42),name=zip.subarray(pos+46,pos+46+length).toString();if(zip.readUInt32LE(lo)!==0x04034b50)fail('Invalid local header');const start=lo+30+zip.readUInt16LE(lo+26)+zip.readUInt16LE(lo+28),b=zip.subarray(start,start+size);if(crc(b)!==zip.readUInt32LE(pos+16)||sha(b)!==sha(fs.readFileSync(path.join(dir,name))))fail('ZIP readback mismatch');verified.add(name);pos+=46+length+zip.readUInt16LE(pos+30)+zip.readUInt16LE(pos+32)}
 if(verified.size!==3)fail('ZIP entry count mismatch');
 console.log(json({out,coverage:manifest.coverage,inputRecords:records.length,selectedRecords:manifest.selectedRecords,selectedMessages:manifest.selectedMessages,zipSha256:sha(fs.readFileSync(out)),createdDateCounts:dateCounts}));
 }catch(e){if(fs.existsSync(out))fs.unlinkSync(out);throw e}finally{fs.rmSync(dir,{recursive:true,force:true})}
}
try{run(parse(process.argv.slice(2)))}catch(e){console.error(e.message);process.exitCode=1}
