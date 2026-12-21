// Swipe a side panel or bottom sheet away.
const phone=matchMedia('(max-width:767px)');
export function swipeClose(box:HTMLDialogElement){let x=0,y=0,move=0,t=0;
 box.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;move=0;t=Date.now()},{passive:true});
 box.addEventListener('touchmove',e=>{const dx=e.touches[0].clientX-x,dy=e.touches[0].clientY-y;
  const d=phone.matches?(box.scrollTop<=0&&dy>Math.abs(dx)?dy:0):(dx>Math.abs(dy)&&!(e.target as Element).closest('.overflow-x-auto')?dx:0);
  if(d>8||move){e.preventDefault();move=Math.max(d,0);box.style.transition='none';box.style.translate=phone.matches?`0 ${move}px`:`${move}px 0`}},{passive:false});
 const end=()=>{box.style.transition=box.style.translate='';if(move>110||(move>40&&Date.now()-t<250))box.close();move=0};
 box.addEventListener('touchend',end);box.addEventListener('touchcancel',end)}
