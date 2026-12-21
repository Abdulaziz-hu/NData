// Local bookmark state. The storage key stays compatible with the old archive filter.
const KEY='saved',EVENT='ndata:bookmarks';
let fallback:string[]=[],memoryOnly=false;
const clean=(value:unknown)=>{if(!Array.isArray(value))return[];const seen=new Set<string>(),out:string[]=[];
 for(const item of value)if(typeof item==='string'&&item&&!seen.has(item)){seen.add(item);out.push(item)}return out};
const read=()=>{if(memoryOnly)return[...fallback];let raw:string|null;
 try{raw=localStorage.getItem(KEY)}catch{memoryOnly=true;return[...fallback]}
 if(raw===null)return[];try{return clean(JSON.parse(raw))}catch{return[]}};
const emit=()=>window.dispatchEvent(new Event(EVENT));
const write=(ids:string[])=>{fallback=clean(ids);if(!memoryOnly)try{localStorage.setItem(KEY,JSON.stringify(fallback))}catch{memoryOnly=true}emit()};
export const getBookmarks=()=>read();
export function toggleBookmark(id:string){const ids=read();write(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id])}
export const clearBookmarks=()=>write([]);
export function subscribeBookmarks(fn:()=>void,signal?:AbortSignal){
 const change=(e:Event)=>{if(e.type==='storage'){const key=(e as StorageEvent).key;if(key!==null&&key!==KEY)return}fn()};
 addEventListener(EVENT,change,signal?{signal}:undefined);addEventListener('storage',change,signal?{signal}:undefined)}
