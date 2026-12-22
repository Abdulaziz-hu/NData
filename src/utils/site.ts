export {REPO} from '../config';
import {REPO} from '../config';
export const url=(p='')=>import.meta.env.BASE_URL.replace(/\/?$/,'/')+p.replace(/^\//,'');
const load=(g:Record<string,any>)=>Object.entries(g).map(([file,m])=>({file,...m.default}));
export const devices=load(import.meta.glob('/data/devices/**/*.json',{eager:true}));
export const asset=(p:string)=>/^https?:/.test(p)?p:url(p);

export const sourceList=(s:string[]|Record<string,string>=[]):[string,string][]=>Array.isArray(s)?s.map(u=>[u,u]):Object.entries(s);
