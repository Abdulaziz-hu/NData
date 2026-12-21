// Loads a language file only when it is needed.
const files=import.meta.glob('../i18n/**/*.json',{import:'default'});
let dict:Record<string,string>={},code='en';
const flat=(o:any,p='',r:any={})=>{for(const k in o)typeof o[k]==='object'?flat(o[k],p+k+'.',r):(r[p+k]=o[k]);return r};
export const lang=()=>code;
export const tr=(k:string,en:string)=>dict[k]??en;
export async function setLang(c:string,save=true){code=c;dict={};
 if(c!=='en'){const f=Object.entries(files).find(([p])=>p.endsWith('/'+(c==='ja'?'jp':c)+'.json'));if(f)dict=flat(await f[1]())}
 if(save)try{localStorage.lang=c}catch{};apply()}
export function apply(){document.querySelectorAll<HTMLElement>('[data-i18n],[data-i18n-ph],[data-i18n-aria],[data-i18n-title]').forEach(e=>{
 const k=e.dataset.i18n;if(k){e.dataset.en??=e.textContent!;e.textContent=dict[k]??e.dataset.en}
 const p=e.dataset.i18nPh;if(p){e.dataset.enPh??=e.getAttribute('placeholder')!;e.setAttribute('placeholder',dict[p]??e.dataset.enPh)}
 const a=e.dataset.i18nAria;if(a){e.dataset.enAria??=e.getAttribute('aria-label')??'';e.setAttribute('aria-label',dict[a]??e.dataset.enAria)}
 const t=e.dataset.i18nTitle;if(t){e.dataset.enTitle??=e.getAttribute('title')??'';e.setAttribute('title',dict[t]??e.dataset.enTitle)}});document.dispatchEvent(new Event('ndata:lang'))}
