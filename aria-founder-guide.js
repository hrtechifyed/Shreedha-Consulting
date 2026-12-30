// © 2026 HRTechify. Responsive tutorial; no automatic video playback.
(()=>{'use strict';
const root=document.getElementById('founder-guide');if(!root)return;
const slides=[...root.querySelectorAll('.fg-slide')],dots=[...root.querySelectorAll('.fg-dot')],stage=root.querySelector('.fg-stage'),video=root.querySelector('video'),toggle=root.querySelector('.fg-toggle'),status=root.querySelector('.fg-status');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');let index=0,userPaused=reduce.matches,hover=false,inView=false,focusInside=false,timer=null,start=null;
const playing=()=>!video.paused&&!video.ended;
function clear(){if(timer!==null){clearTimeout(timer);timer=null}root.dataset.autoRunning="false"}
function render(next,manual=false){if(next===index&&!manual)return;clear();if(index===0&&next!==0)video.pause();index=(next+slides.length)%slides.length;slides.forEach((s,i)=>{const active=i===index;s.setAttribute('aria-hidden',String(!active));s.inert=!active;dots[i].setAttribute('aria-current',String(active))});status.setAttribute('aria-live',manual?'polite':'off');status.textContent='Slide '+(index+1)+' of '+slides.length+' · '+slides[index].dataset.title;schedule()}
function toggleLabel(){toggle.textContent=userPaused?'Resume automatic slides':'Pause automatic slides';toggle.setAttribute('aria-pressed',String(userPaused))}
function schedule(){clear();if(userPaused||hover||focusInside||!inView||document.hidden||playing())return;root.dataset.autoRunning="true";timer=setTimeout(()=>render(index+1),12000)}
root.querySelector('.fg-prev').addEventListener('click',()=>render(index-1,true));root.querySelector('.fg-next').addEventListener('click',()=>render(index+1,true));dots.forEach((d,i)=>d.addEventListener('click',()=>render(i,true)));
toggle.addEventListener('click',()=>{userPaused=!userPaused;toggleLabel();schedule()});
root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;clear()}});root.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;schedule()}});
root.addEventListener('focusin',()=>{focusInside=true;clear()});root.addEventListener('focusout',()=>queueMicrotask(()=>{focusInside=root.contains(document.activeElement);schedule()}));
video.addEventListener('play',clear);for(const e of ['pause','ended','error'])video.addEventListener(e,schedule);
root.addEventListener('keydown',e=>{if(e.target.closest('video,summary,input,textarea,select'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();render(index+(e.key==='ArrowRight'?1:-1),true)}});
stage.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest('video,button,a,summary,input,textarea,select')){start=null;return}start={id:e.pointerId,x:e.clientX,y:e.clientY};clear()});
stage.addEventListener('pointerup',e=>{if(start&&start.id===e.pointerId){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)render(index+(dx<0?1:-1),true)}start=null;schedule()});
stage.addEventListener('pointercancel',()=>{start=null;schedule()});
document.addEventListener('visibilitychange',schedule);reduce.addEventListener('change',e=>{if(e.matches)userPaused=true;toggleLabel();schedule()});
if('IntersectionObserver'in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()},{threshold:.05}).observe(stage);else{inView=true;schedule()}
toggleLabel();status.textContent='Slide 1 of '+slides.length+' · '+slides[0].dataset.title;root.querySelector('.fg-controls').hidden=false;
})();
