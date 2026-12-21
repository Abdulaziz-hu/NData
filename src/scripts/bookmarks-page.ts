import {clearBookmarks,getBookmarks,subscribeBookmarks,toggleBookmark} from './bookmarks';
import {apply,tr} from './i18n'; import {paint,say} from './ui';
const $=<T extends Element>(s:string)=>document.querySelector<T>(s);
let ac:AbortController|undefined;
function init(){
 const root=$<HTMLElement>('[data-bookmarks-page]');if(!root)return;
 ac?.abort();ac=new AbortController();const {signal}=ac;
 document.addEventListener('astro:before-swap',()=>ac?.abort(),{once:true});
 const grid=$<HTMLElement>('#bm-grid')!,empty=$<HTMLElement>('#bm-empty')!,loading=$<HTMLElement>('#bm-loading')!,count=$<HTMLElement>('[data-bm-count]')!,clearBtn=$<HTMLButtonElement>('[data-bm-clear]')!,emptyTitle=$<HTMLElement>('#bm-empty-title')!;
 const templates=new Map<string,HTMLTemplateElement>();for(const t of document.querySelectorAll<HTMLTemplateElement>('[data-bm-template]'))templates.set(t.dataset.id!,t);
 let armed=false,armTimer:number|undefined,focusRequest:{index:number}|'empty'|null=null;
 const setClear=(key='bookmarks.clear',en='CLEAR ALL')=>{clearBtn.dataset.i18n=key;clearBtn.dataset.en=en;clearBtn.textContent=tr(key,en)};
 const disarm=()=>{clearTimeout(armTimer);armed=false;clearBtn.classList.remove('active');setClear()};
 const render=()=>{
  const ids=[...getBookmarks()].reverse().filter(id=>templates.has(id)),frag=document.createDocumentFragment();
  for(const id of ids)frag.append(templates.get(id)!.content.cloneNode(true));
  const focus=focusRequest;focusRequest=null;
  grid.replaceChildren(frag);grid.querySelectorAll('[data-a=save]').forEach(b=>b.setAttribute('aria-pressed','true'));count.textContent=String(ids.length);loading.hidden=true;grid.hidden=!ids.length;empty.hidden=!!ids.length;clearBtn.hidden=!ids.length;if(!ids.length)disarm();
  apply();paint();
  if(focus){if(ids.length){const cards=[...grid.querySelectorAll<HTMLElement>('.data-card')],i=typeof focus==='object'?Math.min(focus.index,cards.length-1):0;cards[i]?.querySelector<HTMLElement>('[data-a=save]')?.focus()}else emptyTitle.focus()}};
 clearBtn.addEventListener('click',()=>{
  if(!armed){armed=true;clearBtn.classList.add('active');setClear('bookmarks.confirm_clear','CONFIRM CLEAR');armTimer=window.setTimeout(disarm,4000);return}
  disarm();focusRequest='empty';clearBookmarks()},{signal});
 grid.addEventListener('click',e=>{
  const btn=(e.target as HTMLElement).closest<HTMLElement>('[data-a]'),card=(e.target as HTMLElement).closest<HTMLElement>('.data-card');if(!btn||!card)return;
  const a=btn.dataset.a,id=card.dataset.id!;
  if(a==='save'){const cards=[...grid.querySelectorAll<HTMLElement>('.data-card')];focusRequest={index:cards.indexOf(card)};toggleBookmark(id)}
  if(a==='copy'){const href=card.querySelector('a')?.href;if(href)navigator.clipboard?.writeText(href).then(()=>say(tr('card.copied','Copied')),()=>{})}
 },{signal});
 subscribeBookmarks(render,signal);render();
}
document.addEventListener('astro:page-load',init);
