import {load} from './data'; import {tr} from './i18n'; import {say,el} from './ui';
const $=(s:string)=>document.querySelector(s) as any,all=(s:string)=>[...document.querySelectorAll<HTMLElement>(s)];
let ac:AbortController|undefined;
function init(){const grid=$('#grid');if(!grid)return;ac?.abort();ac=new AbortController();const signal=ac.signal;
 const params=new URLSearchParams(location.search);let cat='all',limit=12,onlySaved=params.has('saved'),saved:string[]=[],cmp:string[]=[];try{saved=JSON.parse(localStorage.saved||'[]')}catch{}
 const run=()=>{const q=$('#q').value.toLowerCase();let n=0;for(const c of all('.data-card')){const id=c.dataset.id!;const ok=c.dataset.t!.includes(q)&&(cat==='all'||c.dataset.category===cat)&&(!onlySaved||saved.includes(id));if(ok)n++;c.hidden=!ok||n>limit;
  c.querySelector('[data-a=save]')!.setAttribute('aria-pressed',String(saved.includes(id)));c.querySelector('[data-a=cmp]')!.setAttribute('aria-pressed',String(cmp.includes(id)))}
  $('#n').textContent=n;$('#none').hidden=n>0;$('#more').hidden=n<=limit;$('#cn').textContent=cmp.length?`(${cmp.length})`:'';
  const s=$('#saved');s?.setAttribute('aria-pressed',String(onlySaved));s?.classList.toggle('text-red-600',onlySaved)};
 grid.onclick=(e:any)=>{const c=e.target.closest('.data-card'),a=e.target.closest('[data-a]')?.dataset.a;if(!c||!a)return;const id=c.dataset.id;
  if(a==='copy'){const blob=load(id).then(({link,...raw}:any)=>new Blob([JSON.stringify(raw,null,2)],{type:'text/plain'}));navigator.clipboard?.write([new ClipboardItem({'text/plain':blob})]).then(()=>say(tr('card.copied','Copied')),()=>{})}
  if(a==='save'){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{localStorage.saved=JSON.stringify(saved)}catch{}}
  if(a==='cmp')cmp=cmp.includes(id)?cmp.filter(x=>x!==id):[...cmp,id].slice(-3);run()};
 $('#compare').onclick=async()=>{const box=$('#cmpbox'),items:any[]=await Promise.all(cmp.map(load)).catch(()=>[]),close=el('button','btn-raw mt-4',tr('compare.close','Close'));close.onclick=()=>box.close();
  const cols=el('div','flex gap-6 overflow-x-auto','',...items.map(d=>el('div','flex-1 min-w-40','',el('h3','brand-font text-xl',d.name),...Object.entries(d.specs).map(([k,v])=>el('p','text-xs font-mono my-2',k+': '+v)))));
  box.replaceChildren(items.length?cols:el('p','',tr('compare.empty','Pick up to 3 items with the compare button on each card.')),close);box.showModal()};
 document.addEventListener('ndata:saved',()=>{onlySaved=!onlySaved;run()},{signal});
 for(const b of all('[data-cat]'))b.onclick=()=>{cat=b.dataset.cat!;limit=12;all('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));run()};
 for(const b of all('[data-sort]'))b.onclick=()=>{const [k,dir]=b.dataset.sort!.split('-');const val=(c:HTMLElement)=>k==='price'?(c.dataset.price?+c.dataset.price:NaN):Date.parse(c.dataset.date!);
  const cards=all('.data-card').sort((x,y)=>{const p=val(x),q=val(y);if(isNaN(p)||isNaN(q))return +isNaN(p)-+isNaN(q);return dir==='asc'?p-q:q-p});grid.append(...cards);all('[data-sort]').forEach(x=>x.classList.toggle('active',x===b));run()};
 let t:any;$('#q').oninput=()=>{clearTimeout(t);t=setTimeout(()=>{limit=12;run()},80)};$('#more').onclick=()=>{limit+=12;run()};
 $('#q').value=params.get('q')||'';const start=all('[data-cat]').find(b=>b.dataset.cat===params.get('c'));start?start.click():run()}
document.addEventListener('astro:page-load',init);
addEventListener('keydown',e=>{const q=$('#q'),t=(document.activeElement as HTMLElement)?.tagName;if(e.key==='/'&&q&&!/INPUT|TEXTAREA/.test(t)){e.preventDefault();q.focus()}});
