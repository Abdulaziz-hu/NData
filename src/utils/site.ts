export {REPO} from '../config';
import {REPO} from '../config';
export const url=(p='')=>import.meta.env.BASE_URL.replace(/\/?$/,'/')+p.replace(/^\//,'');
// images can be "path" or {file, source, name}
const load=(g:Record<string,any>)=>Object.entries(g).map(([file,m])=>{
 const list=(m.default.images??[]).map((x:any)=>typeof x==='string'?{file:x}:x);
 const d={file,...m.default,images:list.map((x:any)=>x.file),credits:list.map((x:any)=>x.source?{url:x.source,name:x.name||new URL(x.source).hostname.replace(/^www\./,'')}:null)};
 return Object.defineProperty(d,'json',{value:m.default});
});
export const devices=load(import.meta.glob('/data/devices/**/*.json',{eager:true}));
export const asset=(p:string)=>/^https?:/.test(p)?p:url(p);

export const sourceList=(s:string[]|Record<string,string>=[]):[string,string][]=>Array.isArray(s)?s.map(u=>[u,u]):Object.entries(s);
