// One small file per device, loaded only when needed.
import {devices,url,asset} from '../../../utils/site';
export function getStaticPaths() {
  return devices.map((d) => ({ params: { id: d.id }, props: { d } }));
}
export const GET=({props}:any)=>{const {file,...d}=props.d;return new Response(JSON.stringify({...d,images:d.images?.map(asset),link:url(`archive/${d.category}/${d.id}`)}))};
