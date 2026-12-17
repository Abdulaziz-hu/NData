import {load} from './data';
// Search, filter, sort, bookmarks, compare and the side panel.
const $=(s:string)=>document.querySelector(s) as any, all=(s:string)=>[...document.querySelectorAll<HTMLElement>(s)];
let cat='all',limit=12,onlySaved=false,saved:string[]=[],cmp:string[]=[];try{saved=JSON.parse(localStorage.saved||'[]')}catch{}
const el=(tag:string,cls='',text='',...kids:Node[])=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;e.append(...kids);return e as any};
const money=(v:number)=>{const s=el('span','',String(v));s.dataset.usd=v;return s};
const repaint=()=>$('#cur').dispatchEvent(new Event('change'));
function run(){const q=$('#q').value.toLowerCase();let n=0;for(const c of all('.data-card')){const id=c.dataset.id!;const ok=c.dataset.t!.includes(q)&&(cat==='all'||c.dataset.category===cat)&&(!onlySaved||saved.includes(id));if(ok)n++;c.hidden=!ok||n>limit;
c.querySelector('[data-a=save]')!.setAttribute('aria-pressed',String(saved.includes(id)));c.querySelector('[data-a=cmp]')!.setAttribute('aria-pressed',String(cmp.includes(id)))}
$('#n').textContent=n;$('#none').hidden=n>0;$('#more').hidden=n<=limit;$('#cn').textContent=cmp.length||''}
$('#grid').onclick=(e:any)=>{const card=e.target.closest('.data-card');if(!card)return;const id=card.dataset.id,a=e.target.closest('[data-a]')?.dataset.a;
if(!a)return;
if(a==='copy'){const text=load(id).then(({link,...raw})=>new Blob([JSON.stringify(raw,null,2)],{type:'text/plain'}));navigator.clipboard?.write([new ClipboardItem({'text/plain':text})]).catch(()=>{})}
if(a==='save'){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{localStorage.saved=JSON.stringify(saved)}catch{}}
if(a==='cmp')cmp=cmp.includes(id)?cmp.filter(x=>x!==id):[...cmp,id].slice(-3);run()};
$('#compare').onclick=async()=>{const box=$('#cmpbox'),items=await Promise.all(cmp.map(load)).catch(()=>[]),close=el('button','btn-raw mt-4','Close');close.onclick=()=>box.close();
const cols=el('div','flex gap-6 overflow-x-auto','',...items.map(d=>el('div','flex-1 min-w-40','',el('h3','brand-font text-xl',d.name),...Object.entries(d.specs).map(([k,v])=>el('p','text-xs font-mono my-2',k+': '+v)))));
box.replaceChildren(items.length?cols:el('p','','Pick up to 3 items with the compare button on each card.'),close);box.showModal()};
$('#saved').onclick=()=>{onlySaved=!onlySaved;$('#saved').setAttribute('aria-pressed',String(onlySaved));$('#saved').classList.toggle('text-red-600',onlySaved);run()};
for(const b of all('[data-cat]'))b.onclick=()=>{cat=b.dataset.cat!;limit=12;all('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));run()};
for(const b of all('[data-sort]'))b.onclick=()=>{const [k,dir]=b.dataset.sort!.split('-');const val=(c:HTMLElement)=>k==='price'?(c.dataset.price?+c.dataset.price:NaN):Date.parse(c.dataset.date!);
const cards=all('.data-card').sort((x,y)=>{const p=val(x),q=val(y);if(isNaN(p)||isNaN(q))return +isNaN(p)-+isNaN(q);return dir==='asc'?p-q:q-p});$('#grid').append(...cards);all('[data-sort]').forEach(x=>x.classList.toggle('active',x===b));run()};
$('#q').oninput=()=>{limit=12;run()};$('#more').onclick=()=>{limit+=12;run()};
addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==$('#q')){e.preventDefault();$('#q').focus()}});
const params=new URLSearchParams(location.search);$('#q').value=params.get('q')||'';
const start=all('[data-cat]').find(b=>b.dataset.cat===params.get('c'));start?start.click():run();
