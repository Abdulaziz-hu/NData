import rates from '../utils/rates.json';
const R:Record<string,number>=rates;
export const el=(tag:string,cls='',text='',...kids:Node[])=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;e.append(...kids);return e as any};
export function say(m:string){const t=document.querySelector<HTMLElement>('#toast')!;t.textContent=m;t.classList.add('show');clearTimeout((t as any).t);(t as any).t=setTimeout(()=>t.classList.remove('show'),2200)}
export const cur=()=>{try{const c=localStorage.cur;return c&&R[c]?c:'USD'}catch{return'USD'}};
export function paint(){const c=cur(),riyal=document.body.dataset.riyal!;document.querySelectorAll<HTMLElement>('[data-usd]').forEach(e=>{const v=+e.dataset.usd!*R[c];
 if(c==='SAR'){const i=new Image();i.src=riyal;i.alt='SAR ';i.className='riyal';e.replaceChildren(i,v.toLocaleString('en',{maximumFractionDigits:2}))}else e.textContent=new Intl.NumberFormat('en',{style:'currency',currency:c}).format(v)})}
export const currencies=()=>Object.keys(R);
