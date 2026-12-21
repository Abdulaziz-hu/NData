// Build-time search index for the site-wide search overlay.
import {getCollection} from 'astro:content';
import {devices,url} from '../../utils/site';
import {SEARCH_PAGES} from '../../config';
export async function GET(){
 const news=await getCollection('news');
 const items=[
  ...devices.map((d:any)=>({type:'device',id:d.id,title:d.name,manufacturer:d.manufacturer,category:d.category,date:d.release_date,summary:d.summary,terms:Object.values(d.specs??{}),url:url(`archive/${d.category}/${d.id}`)})),
  ...news.map((p:any)=>({type:'news',id:p.id,title:p.data.title,date:p.data.date.toISOString().slice(0,10),tag:p.data.tag,summary:p.data.summary,terms:[p.body??''],url:url('news')+'#'+p.id})),
  ...SEARCH_PAGES.map(([key,title,path,keywords])=>({type:'page',id:path||'home',key,title,terms:[keywords],url:url(path)}))
 ];
 return new Response(JSON.stringify({items}),{headers:{'Content-Type':'application/json'}});
}
