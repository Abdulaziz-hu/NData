import {navigate} from 'astro:transitions/client';
import {load} from './data'; import {tr} from './i18n'; import {say,el} from './ui'; import {swipeClose} from './sheet'; import {getBookmarks,toggleBookmark,subscribeBookmarks} from './bookmarks';
const $=(s:string)=>document.querySelector(s) as any,all=(s:string)=>[...document.querySelectorAll<HTMLElement>(s)];
type State={cat:string;q:string;sort:string;limit:number};
const DEFAULTS:State={cat:'all',q:'',sort:'',limit:12};
let ac:AbortController|undefined,keysBound=false;
function init(){const grid=$('#grid');if(!grid)return;ac?.abort();ac=new AbortController();const signal=ac.signal;
 const params=new URLSearchParams(location.search);if(params.has('saved')){navigate(document.body.dataset.base!+'bookmarks',{history:'replace'});return}
 const cats=all('[data-cat]').map(b=>b.dataset.cat!),sorts=all('[data-sort]').map(b=>b.dataset.sort!);
 const state:State={...DEFAULTS,q:params.get('q')||'',cat:cats.includes(params.get('c')||'')?params.get('c')!:'all',sort:sorts.includes(params.get('sort')||'')?params.get('sort')!:'',limit:12};
 const original=all('.data-card');let cmp:string[]=[],timer:any;
 const fd=$('#filters') as HTMLDialogElement|null;
 const isDefault=()=>state.cat==='all'&&!state.q&&!state.sort&&state.limit===12;
 const sortCards=()=>{const [k,dir]=state.sort.split('-');const val=(c:HTMLElement)=>k==='price'?(c.dataset.price?+c.dataset.price:NaN):Date.parse(c.dataset.date!);
  const cards=all('.data-card').sort((x,y)=>{const p=val(x),q=val(y);if(isNaN(p)||isNaN(q))return +isNaN(p)-+isNaN(q);return dir==='asc'?p-q:q-p});grid.append(...cards)};
 const render=()=>{const q=state.q.toLowerCase(),saved=getBookmarks();let n=0;
  for(const c of all('.data-card')){const id=c.dataset.id!,ok=c.dataset.t!.includes(q)&&(state.cat==='all'||c.dataset.category===state.cat);if(ok)n++;c.hidden=!ok||n>state.limit;
   c.querySelector('[data-a=save]')!.setAttribute('aria-pressed',String(saved.includes(id)));c.querySelector('[data-a=cmp]')!.setAttribute('aria-pressed',String(cmp.includes(id)))}
  $('#none').hidden=n>0;$('#more').hidden=n<=state.limit;
  const cn=cmp.length?`(${cmp.length})`:'';
  for(const e of all('[data-count]'))e.textContent=String(n);
  for(const e of all('[data-cmp-count]'))e.textContent=cn;
  const badge=$('#fbadge');if(badge){const active=(state.cat!=='all'?1:0)+(state.sort?1:0);badge.textContent=String(active);badge.hidden=!active}
  for(const b of all('[data-cat]')){const on=b.dataset.cat===state.cat;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
  for(const b of all('[data-sort]')){const on=b.dataset.sort===state.sort;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
  const d=isDefault();for(const r of all('[data-reset]')){r.disabled=d;r.setAttribute('aria-disabled',String(d))}};
 const syncURL=()=>{const p=new URLSearchParams(location.search);for(const k of ['c','q','sort'])p.delete(k);
  if(state.cat!=='all')p.set('c',state.cat);if(state.q)p.set('q',state.q);if(state.sort)p.set('sort',state.sort);
  const qs=p.toString(),next=location.pathname+(qs?'?'+qs:'')+location.hash;
  if(next!==location.pathname+location.search+location.hash)history.replaceState(history.state,'',next)};
 const apply=()=>{render();syncURL()};
 const setSort=(v:string)=>{state.sort=state.sort===v?'':v;if(state.sort)sortCards();else grid.append(...original);apply()};
 grid.onclick=(e:any)=>{const c=e.target.closest('.data-card'),a=e.target.closest('[data-a]')?.dataset.a;if(!c||!a)return;const id=c.dataset.id;
  if(a==='copy'){const href=c.querySelector('a')?.href;if(href)navigator.clipboard?.writeText(href).then(()=>say(tr('card.copied','Copied')),()=>{})}
  if(a==='save'){toggleBookmark(id);return}
  if(a==='cmp')cmp=cmp.includes(id)?cmp.filter(x=>x!==id):[...cmp,id].slice(-3);render()};
 for(const b of all('[data-compare]'))b.onclick=async()=>{if(fd?.open)fd.close();const box=$('#cmpbox'),items:any[]=await Promise.all(cmp.map(load)).catch(()=>[]),close=el('button','btn-raw',tr('compare.close','Close'));close.onclick=()=>box.close();
  const cols=el('div','flex gap-6 overflow-x-auto','',...items.map(d=>el('div','flex-1 min-w-40','',el('h3','brand-font text-xl',d.name),...Object.entries(d.specs).map(([k,v])=>el('p','text-xs font-mono my-2',k+': '+v)))));
  const foot=el('div','flex gap-2 mt-4');if(cmp.length){const clear=el('button','btn-raw',tr('compare.clear','Clear all'));clear.onclick=()=>{cmp=[];render();box.close()};foot.append(clear)}foot.append(close);
  box.replaceChildren(items.length?cols:el('p','',tr('compare.empty','Pick up to 3 items with the compare button on each card.')),foot);box.showModal()};
 subscribeBookmarks(render,signal);
 for(const b of all('[data-cat]'))b.onclick=()=>{state.cat=b.dataset.cat!;state.limit=12;apply()};
 for(const b of all('[data-sort]'))b.onclick=()=>setSort(b.dataset.sort!);
 $('#q').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>{state.q=$('#q').value;state.limit=12;apply()},80)};
 $('#more').onclick=()=>{state.limit+=12;render()};
 for(const b of all('[data-reset]'))b.onclick=()=>{clearTimeout(timer);Object.assign(state,DEFAULTS);$('#q').value='';grid.append(...original);apply()};
 const fbtn=$('#filters-open') as HTMLButtonElement|null;
 if(fd&&fbtn){fbtn.onclick=()=>{if(fd.open)return fd.close();fbtn.setAttribute('aria-expanded','true');fd.showModal()};
  fd.addEventListener('close',()=>fbtn.setAttribute('aria-expanded','false'),{signal});
  swipeClose(fd)}
 $('#q').value=state.q;if(state.sort)sortCards();apply();
 if(!keysBound){keysBound=true;addEventListener('keydown',e=>{const q=$('#q'),t=(document.activeElement as HTMLElement)?.tagName;if(e.key==='/'&&q&&!/INPUT|TEXTAREA/.test(t)){e.preventDefault();q.focus()}})}}
document.addEventListener('astro:page-load',init);
