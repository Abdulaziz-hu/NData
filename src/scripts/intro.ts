// One-time initial-entry intro. The head script decides whether to add
// .intro-active; this module only handles focus/scroll locking and cleanup.
export function initIntro(){
 const root=document.documentElement;
 const overlay=document.querySelector<HTMLElement>('#intro');
 if(!root.classList.contains('intro-active'))return;
 if(!overlay){root.classList.remove('intro-active');return}

 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let done=false,timer=0;

 const unlock=()=>{
  root.classList.remove('intro-active');
  document.querySelectorAll<HTMLElement>('[data-intro-inert]').forEach(el=>{
   el.removeAttribute('inert');delete el.dataset.introInert;
  });
 };

 const finish=()=>{
  if(done)return;
  done=true;
  clearTimeout(timer);
  reduce.removeEventListener('change',onMotion);
  document.removeEventListener('astro:before-swap',finish);
  window.removeEventListener('pagehide',finish);
  overlay.removeEventListener('animationend',onAnimationEnd);
  unlock();
  overlay.remove();
 };

 const onAnimationEnd=(e:AnimationEvent)=>{
  if(e.target===overlay&&e.animationName==='intro-out')finish();
 };

 const onMotion=()=>{
  if(reduce.matches)finish();
 };

 if(reduce.matches){finish();return}

 // Keep keyboard focus and assistive tech out of the page while it is covered.
 for(const child of Array.from(document.body.children)){
  if(child===overlay||child.matches('script, style, link, template'))continue;
  child.setAttribute('inert','');
  (child as HTMLElement).dataset.introInert='';
 }

 overlay.addEventListener('animationend',onAnimationEnd);
 reduce.addEventListener('change',onMotion);
 document.addEventListener('astro:before-swap',finish);
 window.addEventListener('pagehide',finish);

 // If the exit already ran before this module loaded, clean up immediately.
 const running=overlay.getAnimations().filter(a=>a.playState==='running'||a.playState==='pending');
 if(!running.length){finish();return}

 // Safety net in case animationend is missed.
 timer=window.setTimeout(finish,2200);
}
