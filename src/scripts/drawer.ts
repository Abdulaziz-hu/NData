// Quick preview side panel, used on Home and Archive.
import {load} from './data';
const $=(s:string)=>document.querySelector(s) as any;
const el=(tag:string,cls='',text='',...kids:Node[])=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;e.append(...kids);return e as any};
const money=(v:number)=>{const s=el('span','',String(v));s.dataset.usd=v;return s};
function preview(d:any){const box=$('#drawer'),body=el('div','p-6');
const close=el('button','text-3xl','×');close.ariaLabel='Close';close.onclick=()=>box.close();
const head=el('div','bg-red-600 text-white p-6 flex justify-between','',el('div','','',el('p','text-xs font-mono',d.category.toUpperCase()),el('h2','text-3xl',d.name)),close);
const pics=el('div','flex gap-4 overflow-x-auto');for(const src of d.images||[]){const i=el('img','h-48');i.src=src;i.alt=d.name;pics.append(i)}
const dl=el('dl');const row=(k:string,v:Node)=>dl.append(el('div','spec','',el('dt','opacity-60',k.replace(/_/g,' ').toUpperCase()),el('dd','','',v)));
if(d.launch_price_usd!=null)row('price',money(d.launch_price_usd));for(const[k,v] of Object.entries(d.specs).slice(0,4))row(k,new Text(String(v)));
body.append(pics,el('p','text-lg my-6',d.summary),el('h3','brand-font opacity-50','QUICK SPECS'),dl);
const more=el('a','btn-raw active block text-center my-6','VIEW FULL SPECS');more.href=d.link;body.append(more);
box.replaceChildren(head,body);box.showModal();$('#cur').dispatchEvent(new Event('change'))}
const box=$('#drawer') as HTMLDialogElement, phone=matchMedia('(max-width:767px)');
const cardOf=(e:any)=>e.target.closest?.('.data-card[data-id]');
document.addEventListener('pointerdown',e=>{const c=cardOf(e);if(c)load(c.dataset.id).catch(()=>{})},{passive:true});
document.addEventListener('click',async(e:any)=>{const card=cardOf(e);if(!card||e.target.closest('[data-a]')||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
  try{preview(await load(card.dataset.id));history.pushState({drawer:1},'')}catch{location.href=card.querySelector('a')?.href||card.href}});
box.onclick=e=>{if(e.target===box)box.close()};
// The phone back button or back swipe closes the panel.
box.addEventListener('close',()=>{if(history.state?.drawer)history.back()});
addEventListener('popstate',()=>{if(box.open)box.close()});
// Swipe down (phone) or right (wider screens) to close.
let x=0,y=0,move=0,t=0;
box.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;move=0;t=Date.now()},{passive:true});
box.addEventListener('touchmove',e=>{const dx=e.touches[0].clientX-x,dy=e.touches[0].clientY-y;
  const d=phone.matches?(box.scrollTop<=0&&dy>Math.abs(dx)?dy:0):(dx>Math.abs(dy)&&!(e.target as Element).closest('.overflow-x-auto')?dx:0);
  if(d>8||move){e.preventDefault();move=Math.max(d,0);box.style.transition='none';box.style.translate=phone.matches?`0 ${move}px`:`${move}px 0`}},{passive:false});
const end=()=>{box.style.transition=box.style.translate='';if(move>110||(move>40&&Date.now()-t<250))box.close();move=0};
box.addEventListener('touchend',end);box.addEventListener('touchcancel',end);
