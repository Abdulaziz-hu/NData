import fs from 'fs';
const all=fs.readdirSync('data/devices',{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('data/devices/'+f)));
fs.mkdirSync('public/api',{recursive:true});fs.writeFileSync('public/api/export.json',JSON.stringify(all));
const k=['id','name','category','manufacturer','release_date','launch_price_usd','summary','specs','sources'];
const q=x=>`"${String(typeof x==='object'&&x?JSON.stringify(x):x??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;
fs.writeFileSync('public/api/export.csv',[k.join(','),...all.map(d=>k.map(n=>q(d[n])).join(','))].join('\n'));
if(process.env.CI)try{const r=await (await fetch('https://open.er-api.com/v6/latest/USD')).json();if(r.rates?.SAR)fs.writeFileSync('src/utils/rates.json',JSON.stringify({...JSON.parse(fs.readFileSync('src/utils/rates.json')),...r.rates}))}catch{console.warn('Using saved rates')}