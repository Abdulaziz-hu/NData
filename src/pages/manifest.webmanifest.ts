import {url} from '../utils/site';
export const GET=()=>new Response(JSON.stringify({id:url(),name:'NData',short_name:'NData',description:'Open archive of hardware history',start_url:url(),scope:url(),display:'standalone',background_color:'#e6e6e6',theme_color:'#d71920',
icons:[{src:url('icons/192.png'),sizes:'192x192',type:'image/png'},{src:url('icons/512.png'),sizes:'512x512',type:'image/png'},{src:url('icons/maskable.png'),sizes:'512x512',type:'image/png',purpose:'maskable'}]}),{headers:{'Content-Type':'application/manifest+json'}});
