import fs from 'fs';import crypto from 'crypto';
const files=['./','archive/','news/','about/','stats/','api/search.json',...fs.readdirSync('dist/_astro').map(f=>'_astro/'+f)];
const sw=fs.readFileSync('dist/sw.js','utf8').replace('PRECACHE=[]','PRECACHE='+JSON.stringify(files)).replace('ndata-v1','ndata-'+crypto.createHash('sha1').update(files.join()+Date.now()).digest('hex').slice(0,8));
fs.writeFileSync('dist/sw.js',sw);