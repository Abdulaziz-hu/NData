import {navigate} from 'astro:transitions/client';
import {LANGS} from '../config';
import {setLang,apply,lang,tr} from './i18n';
import {say,paint,cur,currencies} from './ui';
import {swipeClose} from './sheet';
import {getBookmarks,subscribeBookmarks} from './bookmarks';
import {initIntro} from './intro';
initIntro();
const $=(s:string,r:ParentNode=document)=>r.querySelector(s) as any,$$=(s:string)=>[...document.querySelectorAll<HTMLElement>(s)];
const root=document.documentElement,base=document.body.dataset.base!;
const store=(k:string,v?:string)=>{try{if(v!==undefined)localStorage[k]=v;return localStorage[k]}catch{}};
const RTL=['ar','he','fa','ur'];
function applyRoot(){const t=store('theme');root.classList.toggle('dark-mode',t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches);root.lang=lang();root.dir=RTL.includes(lang())?'rtl':'ltr'}
// Dropdown with search, keyboard and screen reader support.
type Opt={v:string,t:string,s:string};
function combo(el:HTMLElement,opts:Opt[],get:()=>string,pick:(v:string)=>void){
 const btn=$('.cb',el),pop=$('.cp',el),inp=$('input',pop),ul=$('ul',pop);let act=0,shown:Opt[]=[];
 const draw=()=>{const q=inp.value.trim().toLowerCase();shown=opts.filter(o=>(o.t+' '+o.s+' '+o.v).toLowerCase().includes(q));
  ul.replaceChildren(...shown.map((o,i)=>{const li=document.createElement('li');li.id=`${el.id}-o${i}`;li.setAttribute('role','option');li.setAttribute('aria-selected',String(o.v===get()));li.textContent=o.t;if(i===act)li.className='on';li.onclick=()=>choose(o);return li}));
  if(!shown.length){const li=document.createElement('li');li.className='none';li.textContent=tr('x.none','No match');ul.append(li)}
  inp.setAttribute('aria-activedescendant',shown.length?`${el.id}-o${act}`:'');ul.children[act]?.scrollIntoView({block:'nearest'})};
 const close=(focus=true)=>{pop.hidden=true;btn.setAttribute('aria-expanded','false');if(focus)btn.focus()};
 const choose=(o:Opt)=>{pick(o.v);close()};
 btn.onclick=()=>{if(!pop.hidden)return close();pop.hidden=false;btn.setAttribute('aria-expanded','true');inp.value='';act=Math.max(0,opts.findIndex(o=>o.v===get()));draw();inp.focus()};
 inp.oninput=()=>{act=0;draw()};
 inp.onkeydown=(e:KeyboardEvent)=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(shown.length){act=(act+(e.key==='ArrowDown'?1:-1)+shown.length)%shown.length;draw()}}
  else if(e.key==='Enter'){e.preventDefault();if(shown[act])choose(shown[act])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Tab')close(false)};
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!el.contains(e.target as Node))close(false)})}
const names=(c:string,loc:string)=>{try{return new Intl.DisplayNames([loc],{type:'language'}).of(c)||c}catch{return c}};
const cn=new Intl.DisplayNames(['en'],{type:'currency'});
const labels=()=>{$$('.combo[data-kind=lang] .lb').forEach(e=>e.textContent=lang().toUpperCase());$$('.combo[data-kind=cur] .lb').forEach(e=>e.textContent=cur())};
const syncBookmarkHeader=()=>{const link=$('#bookmarks-link');if(!link)return;const n=getBookmarks().length,badge=$('#bookmark-count');if(badge){badge.textContent=n>99?'99+':String(n);badge.hidden=!n}const label=tr('nav.bookmarks','BOOKMARKS');link.setAttribute('aria-label',n?`${label} (${n})`:label)};
let bookmarkHeaderBound=false;
const bindBookmarkHeader=()=>{syncBookmarkHeader();if(bookmarkHeaderBound)return;bookmarkHeaderBound=true;subscribeBookmarks(syncBookmarkHeader)};
async function chooseLang(v:string){await setLang(v);applyRoot();labels();syncBookmarkHeader()}
$$('.combo').forEach(el=>{if(el.dataset.kind==='lang')combo(el,LANGS.map(c=>({v:c,t:names(c,c),s:names(c,'en')})),lang,chooseLang);
 else combo(el,currencies().map(c=>({v:c,t:`${c}  ${(()=>{try{return cn.of(c)}catch{return''}})()}`,s:c})),cur,v=>{store('cur',v);labels();paint()})});
// Buttons and dialogs
document.addEventListener('click',e=>{const t=e.target as HTMLElement;
 if(t instanceof HTMLDialogElement&&t.open){const r=t.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return t.close()}
 const b=t.closest?.('button,a') as HTMLElement|null;if(!b)return;
 if(b.dataset.theme!==undefined){store('theme',root.classList.contains('dark-mode')?'light':'dark');applyRoot()}
 const o=b.dataset.open;if(o){const m=$('#menu') as HTMLDialogElement;if(o==='credits'&&m.open)m.close();($('#'+o) as HTMLDialogElement).showModal()}
 if(b.hasAttribute('data-close'))(b.closest('dialog') as HTMLDialogElement).close();
 if(b.matches('#menu a'))($('#menu') as HTMLDialogElement).close()});
swipeClose($('#menu'));
// Small notice about local settings. It never covers content.
const ln=$('#ln');if(!store('ack'))setTimeout(()=>ln.hidden=false,1500);ln.querySelector('button').onclick=()=>{store('ack','1');ln.hidden=true};
// Install as an app
let ask:any;const installs=$$('.install'),ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(navigator as any).standalone;
if(ios)installs.forEach(b=>b.hidden=false);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;installs.forEach(b=>b.hidden=false)});
installs.forEach(b=>b.onclick=async()=>{if(ask){await ask.prompt();ask=null;installs.forEach(x=>x.hidden=true)}else say(tr('x.ios','Tap Share, then Add to Home Screen.'))});
addEventListener('appinstalled',()=>installs.forEach(b=>b.hidden=true));
if(import.meta.env.PROD&&'serviceWorker' in navigator)navigator.serviceWorker.register(base+'sw.js');
// Back to top, using an observer instead of scroll events
const topBtn=$('#top');topBtn.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
new IntersectionObserver(([e])=>topBtn.hidden=e.isIntersecting).observe($('#ts'));
// Swipe left or right between tabs on phones
const tabs=$$('.tabs a');let x=0,y=0,ok=false;
addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;ok=e.touches.length===1&&x>30&&x<innerWidth-30&&!(e.target as Element).closest('dialog,input,pre,.chips,.overflow-x-auto,.combo')},{passive:true});
addEventListener('touchend',e=>{const p=e.changedTouches[0],dx=p.clientX-x;if(!ok||innerWidth>767||Math.abs(dx)<90||Math.abs(p.clientY-y)>50)return;
 const i=tabs.findIndex(a=>a.hasAttribute('aria-current')),n=i<0?null:tabs[i+(dx<0?1:-1)];if(n)navigate((n as HTMLAnchorElement).href)},{passive:true});
// Runs on the first page and after every page change
let io:IntersectionObserver|undefined;
function init(){const rel=location.pathname.slice(base.length).replace(/index\.html$/,'');
 $$('[data-p]').forEach(a=>{const p=a.dataset.p!,on=p===''?rel==='':rel.startsWith(p);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 const h=$('.hdr').offsetHeight,head=new ResizeObserver(()=>root.style.setProperty('--head',$('.hdr').getBoundingClientRect().height+'px'));head.observe($('.hdr'));
 io?.disconnect();const f=$('.find');if(f){const s=document.createElement('div');s.className='fs';f.before(s);io=new IntersectionObserver(([e])=>f.classList.toggle('small',!e.isIntersecting&&e.boundingClientRect.top<h),{rootMargin:`-${h}px 0px 0px 0px`});io.observe(s)}
 bindBookmarkHeader();
 apply();paint();labels();$('#main').focus({preventScroll:true})}
document.addEventListener('astro:after-swap',applyRoot);
document.addEventListener('astro:page-load',init);
setLang(store('lang')||'en',false).then(()=>{applyRoot();labels();init()});
