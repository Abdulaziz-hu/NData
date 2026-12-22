import fs from 'fs';import path from 'path';import Ajv from 'ajv';import formats from 'ajv-formats';
const ajv=new Ajv({allErrors:true});formats(ajv);const v=ajv.compile(JSON.parse(fs.readFileSync('data/schemas/device.schema.json')));let bad=0;
for(const f of fs.readdirSync('data/devices',{recursive:true}).filter(f=>f.endsWith('.json'))){try{const d=JSON.parse(fs.readFileSync('data/devices/'+f));
for(const x of d.images||[]){const i=typeof x==='string'?x:x?.file;if(i&&!/^https:/.test(i)&&!fs.existsSync('public/'+i)){bad++;console.error(f,'missing image public/'+i)}}
if(d.logo&&!fs.existsSync('public/'+d.logo)){bad++;console.error(f,'missing logo public/'+d.logo)}
if(!v(d)){bad++;console.error(f,ajv.errorsText(v.errors))}else if(f.split(path.sep).join('/')!==`${d.category}/${d.id}.json`){bad++;console.error(f,'path must match category/id.json')}}catch(e){bad++;console.error(f,e.message)}}
process.exit(bad?1:0);