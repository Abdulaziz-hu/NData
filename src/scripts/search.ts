import {navigate} from 'astro:transitions/client';
import {apply,lang,tr} from './i18n';

type Kind='device'|'news'|'page';
type Item={type:Kind;id:string;title:string;url:string;manufacturer?:string;category?:string;date?:string;summary?:string;tag?:string;key?:string;terms?:string[]};

const MAX=12;
let items:Item[]|null=null,loadState:'idle'|'loading'|'error'='idle';
let results:Item[]=[],optionEls:HTMLElement[]=[],active=-1,docBound=false;

const getDialog=()=>document.querySelector<HTMLDialogElement>('#search');
const getInput=()=>document.querySelector<HTMLInputElement>('#search-input');
const getList=()=>document.querySelector<HTMLUListElement>('#search-results');
const getStatus=()=>document.querySelector<HTMLElement>('#search-status');

const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const typeLabel=(t:Kind)=>tr('search.type.'+t,t==='device'?'Device':t==='news'?'News':'Page');
const CAT:Record<string,string>={smartphones:'PHONES',laptops:'LAPTOPS',wearables:'AUDIO/WEAR',components:'COMPONENTS',tablets:'TABLETS',cameras:'CAMERAS',gaming:'GAMING',monitors:'MONITORS',networking:'NETWORKING'};
const titleOf=(it:Item)=>it.type==='page'&&it.key?tr(it.key,it.title):it.title;
const categoryOf=(it:Item)=>it.category?tr('filters.'+it.category,CAT[it.category]??it.category.toUpperCase()):'';
const base=()=>document.body.dataset.base||'/';

type Field={text:string;weight:number};
function fieldsOf(it:Item):Field[]{
 const f:Field[]=[{text:titleOf(it),weight:10}];
 if(it.type==='page'){
  if(it.key)f.push({text:it.key,weight:1});
  f.push({text:it.title,weight:4},{text:tr('search.type.page','Page'),weight:1});
  for(const term of it.terms??[])f.push({text:term,weight:3});
 }else if(it.type==='device'){
  f.push({text:it.manufacturer??'',weight:5},{text:it.category??'',weight:4},{text:categoryOf(it),weight:5},{text:tr('search.type.device','Device'),weight:1},{text:it.summary??'',weight:2});
  for(const term of it.terms??[])f.push({text:term,weight:1});
 }else{
  f.push({text:it.tag??'',weight:3},{text:tr('search.type.news','News'),weight:1},{text:it.summary??'',weight:2});
  for(const term of it.terms??[])f.push({text:term,weight:1});
 }
 return f.map(x=>({text:norm(x.text),weight:x.weight}));
}
function scoreItem(it:Item,tokens:string[]){
 const fields=fieldsOf(it);let total=0;
 for(const tok of tokens){
  let best=0;
  for(const f of fields){
   if(!f.text)continue;
   const idx=f.text.indexOf(tok);if(idx<0)continue;
   let s=f.weight;
   if(f.text===tok)s+=8;else if(idx===0)s+=5;else if(/[\s\-_/(),.]/.test(f.text[idx-1]))s+=3;
   if(s>best)best=s;
  }
  if(!best)return 0;
  total+=best;
 }
 return total+(it.type==='device'?3:it.type==='news'?2:1)-Math.min(titleOf(it).length/100,1);
}
function find(q:string){
 const tokens=norm(q).split(/\s+/).filter(Boolean);if(!tokens.length||!items)return [];
 const scored:{it:Item;s:number}[]=[];
 for(const it of items){const s=scoreItem(it,tokens);if(s>0)scored.push({it,s})}
 scored.sort((a,b)=>b.s-a.s||titleOf(a.it).localeCompare(titleOf(b.it),lang())||a.it.id.localeCompare(b.it.id));
 return scored.slice(0,MAX).map(x=>x.it);
}

function highlight(text:string,tokens:string[]){
 const frag=document.createDocumentFragment(),low=text.toLowerCase(),ranges:{s:number;e:number}[]=[];
 for(const t of tokens){if(!t)continue;let i=low.indexOf(t);while(i>=0){ranges.push({s:i,e:i+t.length});i=low.indexOf(t,i+t.length)}}
 if(!ranges.length){frag.append(document.createTextNode(text));return frag}
 ranges.sort((a,b)=>a.s-b.s);const merged:{s:number;e:number}[]=[];
 for(const r of ranges){const last=merged[merged.length-1];if(last&&r.s<=last.e)last.e=Math.max(last.e,r.e);else merged.push({...r})}
 let pos=0;
 for(const r of merged){
  if(r.s>pos)frag.append(document.createTextNode(text.slice(pos,r.s)));
  const m=document.createElement('mark');m.textContent=text.slice(r.s,r.e);frag.append(m);pos=r.e;
 }
 if(pos<text.length)frag.append(document.createTextNode(text.slice(pos)));
 return frag;
}
function metaOf(it:Item){
 if(it.type==='device')return [it.manufacturer,categoryOf(it),it.date?.slice(0,4)].filter(Boolean).join(' · ');
 if(it.type==='news')return [it.date,it.tag].filter(Boolean).join(' · ');
 const b=base();return it.url.startsWith(b)?'/'+it.url.slice(b.length):it.url;
}
function updateActive(scroll=true){
 optionEls.forEach((el,i)=>{const on=i===active;el.classList.toggle('on',on);el.setAttribute('aria-selected',String(on));if(on&&scroll)el.scrollIntoView({block:'nearest'})});
 const inp=getInput();if(inp)inp.setAttribute('aria-activedescendant',active>=0&&optionEls[active]?optionEls[active].id:'');
}
function renderList(list:Item[],tokens:string[]){
 const ul=getList();if(!ul)return;
 optionEls=[];ul.replaceChildren();
 const frag=document.createDocumentFragment();
 list.forEach((it,i)=>{
  const li=document.createElement('li');li.id=`search-opt-${i}`;li.className='search-result';li.setAttribute('role','option');li.setAttribute('aria-selected','false');
  const chip=document.createElement('span');chip.className='search-type';chip.textContent=typeLabel(it.type);
  const main=document.createElement('span');main.className='search-main';
  const title=document.createElement('strong');title.className='search-title';title.append(highlight(titleOf(it),tokens));
  const meta=document.createElement('span');meta.className='search-meta';meta.textContent=metaOf(it);
  main.append(title,meta);
  const sum=it.summary?.trim();if(sum){const p=document.createElement('span');p.className='search-sub';p.textContent=sum;main.append(p)}
  li.append(chip,main);frag.append(li);optionEls.push(li);
 });
 ul.append(frag);
}
function render(){
 const inp=getInput(),ul=getList(),st=getStatus();if(!inp||!ul||!st)return;
 const q=inp.value.trim();
 if(!items){
  optionEls=[];results=[];active=-1;ul.replaceChildren();inp.setAttribute('aria-activedescendant','');
  st.textContent=loadState==='error'?tr('search.error','Search is unavailable right now.'):tr('search.loading','Loading search index...');
  return;
 }
 const rawTokens=q.toLowerCase().split(/\s+/).filter(Boolean);
 let list:Item[];
 if(!q){list=items.filter(it=>it.type==='page');st.textContent=tr('search.quick','Quick links')}
 else{
  list=find(q);
  st.textContent=!list.length?tr('search.empty','No results found.'):list.length===1?tr('search.one','1 result'):tr('search.count','{n} results').replace('{n}',String(list.length));
 }
 results=list;renderList(list,rawTokens);active=list.length?0:-1;updateActive(false);
}
function ensureIndex(){
 if(items||loadState==='loading')return;
 loadState='loading';
 fetch(base()+'api/search.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then((d:any)=>{
  items=Array.isArray(d)?d:d.items||[];loadState='idle';
  if(getDialog()?.open)render();
 }).catch(()=>{loadState='error';if(getDialog()?.open)render()});
}
function openSearch(){
 const d=getDialog();if(!d)return;
 if(d.open){const inp=getInput();inp?.focus();inp?.select();return}
 document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(x=>{if(x!==d)x.close()});
 d.showModal();
 const inp=getInput();if(inp){inp.value='';inp.setAttribute('aria-expanded','true');inp.focus()}
 active=-1;apply();ensureIndex();render();
}
function go(it:Item){getDialog()?.close();navigate(it.url)}

function setup(){
 const d=getDialog();if(!d)return;
 if(!docBound){
  docBound=true;
  document.addEventListener('click',e=>{
   if((e.target as Element)?.closest?.('[data-open-search]')){e.preventDefault();openSearch()}
  });
  document.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&(e.key.toLowerCase()==='f'||e.code==='KeyF')){e.preventDefault();openSearch()}
  },true);
  document.addEventListener('ndata:lang',()=>{if(getDialog()?.open)render()});
  document.addEventListener('astro:before-swap',()=>{const x=getDialog();if(x?.open)x.close()});
 }
 if(d.dataset.searchBound)return;
 d.dataset.searchBound='1';
 const inp=getInput(),ul=getList();
 inp?.addEventListener('input',()=>{if(!items&&loadState==='error'){loadState='idle';ensureIndex()}render()});
 inp?.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();if(!results.length)return;
   const dir=e.key==='ArrowDown'?1:-1;active=active<0?(dir>0?0:results.length-1):(active+dir+results.length)%results.length;updateActive();
  }else if(e.key==='Enter'){
   e.preventDefault();if(active>=0&&results[active])go(results[active]);
  }else if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation();d.close();
  }
 });
 ul?.addEventListener('click',e=>{
  const li=(e.target as Element)?.closest<HTMLElement>('[role=option]');if(!li)return;
  const i=optionEls.indexOf(li);if(i>=0&&results[i])go(results[i]);
 });
 ul?.addEventListener('mousemove',e=>{
  const li=(e.target as Element)?.closest<HTMLElement>('[role=option]');if(!li)return;
  const i=optionEls.indexOf(li);if(i>=0&&i!==active){active=i;updateActive(false)}
 });
 d.addEventListener('close',()=>{active=-1;getInput()?.setAttribute('aria-expanded','false')});
}
setup();
document.addEventListener('astro:page-load',setup);
