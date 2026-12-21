import {navigate} from 'astro:transitions/client';
import xIcon from 'lucide-static/icons/x.svg?raw';
import {load} from './data'; import {tr} from './i18n'; import {el,paint} from './ui'; import {swipeClose} from './sheet';
const $=(s:string)=>document.querySelector(s) as any;
function preview(d:any){const box=$('#drawer') as HTMLDialogElement;
 const close=el('button','ib ib-close ib-close-inv');close.type='button';close.setAttribute('aria-label','Close');close.innerHTML=xIcon;close.onclick=()=>box.close();
 const head=el('div','bg-red-600 text-white p-6 flex justify-between','',el('div','','',el('p','text-xs font-mono',d.category.toUpperCase()),el('h2','text-3xl',d.name)),close);
 const pics=el('div','flex gap-4 overflow-x-auto');for(const src of d.images||[]){const i=el('img','h-48');i.src=src;i.alt=d.name;pics.append(i)}
 const dl=el('dl');const row=(k:string,v:Node)=>dl.append(el('div','spec','',el('dt','opacity-70',k.replace(/_/g,' ').toUpperCase()),el('dd','','',v)));
 if(d.launch_price_usd!=null){const p=el('span');p.dataset.usd=d.launch_price_usd;row(tr('modal.price','price'),p)}
 for(const[k,v] of Object.entries(d.specs).slice(0,4))row(k,new Text(String(v)));
 const more=el('a','btn-raw active block text-center my-6',tr('x.full','View full specs'));more.href=d.link;
 box.replaceChildren(head,el('div','p-6','',pics,el('p','text-lg my-6',d.summary),el('h3','brand-font opacity-70',tr('x.quick','Quick specs')),dl,more));
 box.showModal();paint();box.scrollTop=0}
const card=(e:any)=>e.target.closest?.('.data-card[data-id]');
document.addEventListener('pointerdown',e=>{const c=card(e);if(c)load(c.dataset.id).catch(()=>{})},{passive:true});
document.addEventListener('click',async(e:any)=>{const c=card(e);if(!c||e.target.closest('[data-a]')||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
 try{preview(await load(c.dataset.id))}catch{navigate(c.querySelector('a').href)}},true);
document.addEventListener('astro:page-load',()=>{const b=$('#drawer');if(b)swipeClose(b)});
