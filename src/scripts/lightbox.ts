function init(){
 const box=document.querySelector<HTMLDialogElement>('#zoom'),main=document.querySelector<HTMLImageElement>('#gmain');if(!box||!main)return;
 const stage=box.querySelector<HTMLElement>('.zm-stage')!,img=stage.querySelector('img')!,out=box.querySelector('output')!;
 const list=[...document.querySelectorAll<HTMLElement>('[data-img]')].map(b=>b.dataset.img!);
 let s=1,x=0,y=0,n=0,moved=false;const pts=new Map<number,{x:number,y:number}>();
 const draw=()=>{const mx=Math.max(0,(img.offsetWidth*s-stage.clientWidth)/2),my=Math.max(0,(img.offsetHeight*s-stage.clientHeight)/2);
  x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));img.style.transform=`translate(${x}px,${y}px) scale(${s})`;out.textContent=Math.round(s*100)+'%';stage.classList.toggle('zoomed',s>1)};
 const zoom=(to:number,cx?:number,cy?:number)=>{const r=stage.getBoundingClientRect(),px=cx===undefined?0:cx-r.left-r.width/2,py=cy===undefined?0:cy-r.top-r.height/2,k=Math.min(6,Math.max(1,to));
  x=px-(px-x)*k/s;y=py-(py-y)*k/s;s=k;draw()};
 const show=(i:number)=>{if(list.length){n=(i+list.length)%list.length;img.src=list[n]}s=1;x=y=0;draw()};
 const open=()=>{img.alt=main.alt;img.src=main.src;box.showModal();show(Math.max(0,list.findIndex(u=>main.src.endsWith(u))));for(const a of ['prev','next'])box.querySelector<HTMLElement>(`[data-z=${a}]`)!.hidden=list.length<2};
 main.tabIndex=0;main.setAttribute('role','button');main.onclick=open;main.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
 box.querySelectorAll<HTMLElement>('[data-z]').forEach(b=>b.onclick=()=>{const a=b.dataset.z;if(a==='in')zoom(s*1.4);else if(a==='out')zoom(s/1.4);else show(n+(a==='next'?1:-1))});
 box.onkeydown=e=>{if(e.key==='+'||e.key==='=')zoom(s*1.4);if(e.key==='-')zoom(s/1.4);if(e.key==='0')show(n);if(e.key==='ArrowRight')show(n+1);if(e.key==='ArrowLeft')show(n-1)};
 stage.onwheel=e=>{e.preventDefault();zoom(s*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)};
 stage.ondblclick=e=>zoom(s>1?1:2.5,e.clientX,e.clientY);
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false};
 stage.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const other=[...pts].find(([id])=>id!==e.pointerId)?.[1];
  if(other){const before=Math.hypot(p.x-other.x,p.y-other.y),now=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(before)zoom(s*now/before,(e.clientX+other.x)/2,(e.clientY+other.y)/2)}
  else{x+=e.clientX-p.x;y+=e.clientY-p.y;draw()}
  moved=true;pts.set(e.pointerId,{x:e.clientX,y:e.clientY})};
 stage.onpointerup=stage.onpointercancel=e=>{pts.delete(e.pointerId)};
 img.onload=draw}
document.addEventListener('astro:page-load',init);
