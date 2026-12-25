'use strict';
const ins=[...document.querySelectorAll('[data-in]')],val=k=>{const i=ins.find(i=>i.dataset.in===k);return i?i.value.replace(/\s+/g,' ').trim():''};
function fill(){for(const s of document.querySelectorAll('[data-k]')){const v=val(s.dataset.k);if(s.dataset.x===undefined)s.dataset.x=s.textContent;s.textContent=v||s.dataset.x;s.classList.toggle('ex',!v)}
 for(const a of document.querySelectorAll('article')){a.querySelector('.wa').href='https://wa.me/?text='+encodeURIComponent(a.querySelector('.msg').textContent);const v=a.querySelector('.vid');if(!v)continue;
  const t=JSON.parse(a.dataset.t),p=k=>{const x=val(k);if(x)return x};for(const k of ['a','b','time','place','host','baby','who','what','fam','from'])if(p(k)&&t[k]===undefined)t[k]=p(k);if(p('date'))t.date=p('date');if(p('reply')&&t.rsvp===undefined&&t.line===undefined)t.reply=t.rsvp='Please reply by '+p('reply');
  v.href=a.dataset.page+'#d='+a.dataset.d+'&c='+a.dataset.c+'&t='+encodeURIComponent(JSON.stringify(t))}}
for(const i of ins)i.addEventListener('input',fill);
for(const a of document.querySelectorAll('article'))a.querySelector('.copy').onclick=async()=>{const m=a.querySelector('.msg'),ok=a.querySelector('.ok'),left=[...new Set([...m.querySelectorAll('.ex')].map(s=>s.textContent))],note=left.length?' Still with example words: '+left.join(', ')+'.':'';
 document.querySelectorAll('.ok').forEach(o=>o.textContent='');try{await navigator.clipboard.writeText(m.textContent);ok.textContent='Copied.'+note}catch{const r=document.createRange();r.selectNodeContents(m);const s=getSelection();s.removeAllRanges();s.addRange(r);ok.textContent='The text is marked now. Press and hold it, then choose Copy.'+note}};
const F=document.getElementById('fill');if(innerWidth>800)F.open=true;fill();addEventListener('pageshow',fill);
