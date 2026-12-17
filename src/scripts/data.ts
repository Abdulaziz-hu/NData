const cache=new Map<string,Promise<any>>();
export function load(id:string){const base=document.querySelector<HTMLElement>('#drawer')!.dataset.base;
  if(!cache.has(id))cache.set(id,fetch(`${base}api/device/${id}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{cache.delete(id);throw e}));
  return cache.get(id)!}
