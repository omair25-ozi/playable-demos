/* the page around a card: tap label, sound, buttons. Nothing is stored and no name is sent to a server: names live after the # in the link. */
(()=>{const w=window.CARD,d=window.DETAILS,pv=w.preview,$=h=>{const x=document.createElement('div');x.innerHTML=h;return x.firstElementChild};
const st=document.createElement('style');st.textContent=`
html,body{margin:0;height:100%;overflow:hidden;background:${w.bg}}body{display:block}#c{position:fixed;left:50%;top:0;transform:translateX(-50%);display:block;height:auto;width:min(100vw,calc((100dvh - ${pv?0:92}px)*.5625));cursor:pointer;touch-action:manipulation}
#tap{position:fixed;left:16px;right:16px;bottom:34px;text-align:center;font:italic 600 24px/1.25 Cormorant,Georgia,serif;color:#fff3d0;pointer-events:none;animation:p 1.8s infinite}@keyframes p{50%{opacity:.55}}
#bar{position:fixed;left:0;right:0;bottom:0;padding:22px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:7px;justify-items:center;background:linear-gradient(transparent,${w.bg} 30%);opacity:0;transform:translateY(20px);transition:.8s;visibility:hidden}
#bar.on{opacity:1;transform:none;visibility:visible}#bar a{font:700 19px/1.15 Cormorant,Georgia,serif;text-align:center}#bar .m{display:grid;place-items:center;min-height:50px;width:min(100%,420px);box-sizing:border-box;padding:6px 18px;border-radius:26px;background:linear-gradient(120deg,#f6e3b0,#d9b36a);color:#2d1f10;text-decoration:none}
#bar .s{color:#f6e3b0;font-weight:500;font-size:17px;min-height:26px;display:grid;place-items:center}a:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#snd{position:fixed;right:10px;top:10px;width:46px;height:46px;border-radius:50%;border:1.5px solid #d9b36a;background:rgba(10,14,34,.55);color:#f6e3b0;font-size:20px;cursor:pointer;display:none}
@media (prefers-reduced-motion:reduce){#tap{animation:none}#bar{transition:none}}`;document.head.append(st);
cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',w.alt+(d.to?' For '+d.to+'.':'')+(d.fam?' With love from '+d.fam+'.':''));
let started=0;
/* sound made here, so no sound file can fail; the music is a small file */
let ac,out,music,on=1;const noise=()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;return s};
const hiss=(at,len,f1,f2,v,type='bandpass')=>{const s=noise(),f=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime+at;f.type=type;f.Q.value=1.2;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+len);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.08,len/4));a.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(a).connect(out);s.start(t);s.stop(t+len+.05)};
const boom=(at,v)=>{const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.35);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(a).connect(out);o.start(t);o.stop(t+.65);hiss(at,.7,1400,300,v*.6,'lowpass');for(let i=0;i<9;i++)hiss(at+.25+Math.random()*.9,.05,3800+Math.random()*2500,3000,v*.16)};
const fx=k=>{if(!ac||!on)return;if(w.sound=='rocket'){if(k=='start'){hiss(0,1,5200,4200,.05);hiss(1.05,1.25,700,2600,.16);boom(2.38,.75)}else boom(0,.32)}else{hiss(0,k=='start'?2.6:.9,320,k=='start'?1100:900,k=='start'?.16:.1)}};
const snd=$('<button id="snd" aria-label="Sound on or off">♪</button>');snd.onclick=()=>{on=!on;if(out)out.gain.value=on?1:0;if(music)music.muted=!on;snd.style.opacity=on?1:.45};
const start=(quiet)=>{if(started)return;started=performance.now();tap.remove();if(!quiet){try{ac=new (window.AudioContext||webkitAudioContext)();out=ac.createGain();out.connect(ac.destination);fx('start')}catch(e){}music=new Audio('../music.m4a');music.volume=.55;setTimeout(()=>{if(!document.hidden)music.play().catch(()=>{})},w.music*1000);snd.style.display='block'}if(!pv)setTimeout(()=>bar.classList.add('on'),w.after*1000)};
const tap=$('<div id="tap"></div>');tap.textContent=(d.to?d.to+', ':'')+(d.to?w.tap[0].toLowerCase()+w.tap.slice(1):w.tap);
const back='../#c='+w.id+(d.shown?'&t='+encodeURIComponent(d.shown):''),bar=$('<div id="bar"><a class="m"></a><a class="s" target="_blank" rel="noopener">Nikah and Eid invitations that open like this</a></div>');bar.children[0].href=back;bar.children[0].textContent=d.shown?`Send a card back to ${d.shown}`:'Make your own card, free';bar.children[1].href=w.shop;
if(w.invite){const m=bar.children[0],s=bar.children[1];s.href='../#c=iftar';s.removeAttribute('target');s.textContent='Make your own iftar invitation, free';if(d.example){m.href='../#c=iftar';m.textContent='Make your iftar invitation, free';s.remove()}else{m.textContent='Answer: thank you, we are coming';m.target='_blank';m.rel='noopener';m.href='https://wa.me/?text='+encodeURIComponent('Thank you for the iftar invitation'+(d.day?' on '+d.day:'')+'. We are coming.')}}
document.body.append(tap,bar,snd);if(pv)tap.style.display='none';
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect();if(!started)return start();if(performance.now()-started>w.free*1000){onTap((e.clientX-b.left)/b.width*1080,(e.clientY-b.top)/b.height*1920);fx('tap')}});
cv.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();cv.click()}});
document.addEventListener('visibilitychange',()=>{if(music&&started){if(document.hidden)music.pause();else if(on&&!music.ended&&music.currentTime>0)music.play().catch(()=>{})}});
addEventListener('hashchange',()=>location.reload());
if(pv){const go=setInterval(()=>{if(window.GO){clearInterval(go);start(1);GO()}},60)}
})();
