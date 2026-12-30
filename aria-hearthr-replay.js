/* Read-only presentation of one already recorded synthetic exchange; no remote requests. */
(()=>{
  const root=document.getElementById('hearthr-exchange');if(!root)return;
  const stages=[...root.querySelectorAll('.hra-stage')],play=root.querySelector('#hra-play'),prev=root.querySelector('#hra-prev'),next=root.querySelector('#hra-next'),status=root.querySelector('#hra-current');
  const messages=[
    '1 of 3 · HeartHR sends a synthetic request.',
    '2 of 3 · ARIA returns a correlated advisory.',
    '3 of 3 · HeartHR validates locally: all five checks passed.'
  ];
  let step=0,timer=null;
  function render(){
    stages.forEach((el,i)=>{el.dataset.active=String(i===step);if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
    status.textContent=messages[step];prev.disabled=step===0;next.disabled=step===stages.length-1;
    play.textContent=timer?'Pause replay':step===stages.length-1?'Replay exchange':'Play replay';
    play.setAttribute('aria-pressed',String(Boolean(timer)));
  }
  function stop(){if(timer!==null){clearInterval(timer);timer=null;}render()}
  function seek(index){stop();step=Math.max(0,Math.min(stages.length-1,index));render()}
  play.addEventListener('click',()=>{if(timer!==null){stop();return;}if(step===stages.length-1)step=0;timer=setInterval(()=>{step++;if(step>=stages.length-1){step=stages.length-1;stop();return;}render()},2600);render()});
  prev.addEventListener('click',()=>seek(step-1));next.addEventListener('click',()=>seek(step+1));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});render();
})();
