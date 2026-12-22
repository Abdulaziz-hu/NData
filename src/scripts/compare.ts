import xIcon from 'lucide-static/icons/x.svg?raw';
import {tr} from './i18n'; import {el,paint} from './ui';
const icon=(cls:string,label:string,fn:()=>void)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);b.innerHTML=xIcon;b.onclick=fn;return b};
const price=(d:any)=>{if(d.launch_price_usd==null)return el('span','','-');const s=el('span');s.dataset.usd=d.launch_price_usd;return s};
export function openCompare(box:HTMLDialogElement,items:any[],remove:(id:string)=>void,clear:()=>void){
 const head=el('div','cm-head','',el('h2','brand-font',tr('compare.title','Compare')),icon('ib',tr('compare.close','Close'),()=>box.close()));
 if(!items.length){box.replaceChildren(head,el('p','cm-note',tr('compare.empty','Pick up to 3 items with the compare button on each card.')));if(!box.open)box.showModal();return}
 const table=el('table','cm-table'),top=el('tr','','',el('th'));
 for(const d of items){const th=el('th');th.scope='col';
  if(d.images?.[0]){const i=el('img');i.src=d.images[0];i.alt='';th.append(i)}
  const a=el('a','cm-name',d.name);a.href=d.link;a.onclick=()=>box.close();
  th.append(el('small','',d.manufacturer),a,icon('ib cm-x',`${tr('compare.remove','Remove')} ${d.name}`,()=>{remove(d.id);openCompare(box,items.filter(x=>x!==d),remove,clear)}));top.append(th)}
 const body=el('tbody');
 const row=(label:string,values:string[],cells:Node[])=>{const r=el('tr',items.length>1&&new Set(values).size===1?'cm-same':'','',el('th','',label),...cells.map(c=>el('td','','',c)));r.firstChild.scope='row';body.append(r)};
 row(tr('compare.price','Price'),items.map(d=>String(d.launch_price_usd)),items.map(price));
 row(tr('compare.released','Released'),items.map(d=>String(d.release_date)),items.map(d=>new Text(d.release_date||'-')));
 for(const k of new Set<string>(items.flatMap(d=>Object.keys(d.specs)))){const v=items.map(d=>String(d.specs[k]??'-'));row(k.replace(/_/g,' '),v,v.map(x=>new Text(x)))}
 table.append(el('thead','','',top),body);
 const check=el('input');check.type='checkbox';check.onchange=()=>table.classList.toggle('diff',check.checked);
 const only=el('label','cm-only','',check,el('span','',tr('compare.diff','Only show differences')));only.hidden=items.length<2;
 const all=el('button','btn-raw',tr('compare.clear','Clear all'));all.type='button';all.onclick=()=>{clear();box.close()};
 box.replaceChildren(head,el('div','cm-scroll','',table),el('div','cm-foot','',only,el('span','cm-note',items.length<2?tr('compare.more','Add one more item to see the differences.'):''),all));
 if(!box.open)box.showModal();paint()}
