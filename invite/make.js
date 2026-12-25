/* Invitation maker. Everything happens in this browser: names are typed, drawn and turned into a video here. Nothing is sent. */
(()=>{const $=i=>document.getElementById(i),UP=document.body.dataset.up||'',D=window.DESIGNS,FPS=24,LEN=15,PAY=window.PAY;
const hash=new URLSearchParams(location.hash.slice(1));let d=D.find(x=>x.id===(hash.get('d')||document.body.dataset.first))||D[0],col=+hash.get('c')||0,vals={},win=null,mode='still',t0=0,raf=0,busy=false,shown=null,paid=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cut=(s,m)=>[...s.replace(/\s+/g,' ').trim()].slice(0,m||60).join('');
const dayText=(s,y)=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s);if(!m)return '';const x=new Date(Date.UTC(+m[1],m[2]-1,+m[3])),f=o=>new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...o}).format(x);return f({weekday:'long'})+', '+x.getUTCDate()+' '+f({month:'long'})+(y?' '+m[1]:'')};
try{const s=JSON.parse(localStorage.getItem('invite-code')||'null');if(s&&s.until>Date.now())paid=s}catch{}
$('pick').innerHTML=D.map(x=>`<label><input type="radio" name="d" value="${x.id}"><img src="${UP}t/${x.id}.jpg" width="180" height="320" alt="" loading="lazy"><b>${x.occ}</b><small>${x.name}</small></label>`).join('');
function row(f,more){const id='f-'+f.k,v=vals[f.k]!==undefined?vals[f.k]:f.d||'',ph=f.p?` placeholder="${esc(f.p)}"`:'';
 if(f.o)return `<div><label for="${id}">${f.l}</label><select id="${id}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${b}</option>`).join('')}</select></div>`;
 const inp=`<input type="text" id="${id}" value="${esc(v)}" maxlength="${f.m||60}"${ph}${f.ar?' dir="rtl" lang="ar"':' dir="auto"'}${f.list?' list="towns"':''}${more?'':' required'} autocomplete="off">`;
 return `<div${f.t==='day'?' class="wide"':''}><label for="${id}">${f.l}</label>${f.t==='day'?`<div class="day"><input type="date" id="pickday" aria-label="Choose the day" min="2026-12-01" max="2029-12-31">${inp}</div>`:inp}</div>`}
function form(){$('must').innerHTML=d.must.map(f=>row(f)).join('');$('more').innerHTML=d.more.map(f=>row(f,1)).join('');
 $('cols').innerHTML=d.colours.length?d.colours.map((c,i)=>`<label><input type="radio" name="c" value="${i}"${i===col?' checked':''}><span>${c[0]}</span></label>`).join(''):'';$('colbox').hidden=!d.colours.length;
 $('music').value=d.music;document.querySelector(`#pick input[value=${d.id}]`).checked=true;$('hint').textContent=d.sun?'Choose the day and your city: the sunset time is filled in for you. If your mosque uses another time, type it.':'';
 $('towns').innerHTML=d.sun?window.CITIES.map(c=>`<option value="${c[0]}">${c[1]}`).join(''):''}
const first=s=>{s=s.trim();if(!s)return '';if(window.Intl&&Intl.Segmenter)for(const g of new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s))return g.segment;return [...s][0]};
function details(){const o={},miss=[];for(const f of d.must){const v=cut(vals[f.k]||'',f.m);if(!v)miss.push(f);o[f.k]=v||f.p}for(const f of d.more)o[f.k]=vals[f.k]!==undefined?cut(vals[f.k],f.m):f.d||'';
 const c=d.colours[col]?d.colours[col][1]:{};if(c.title&&vals.title===undefined)o.title=c.title;for(const k in c)if(k!=='title')o[k]=c[k];
 if(d.ini){const a=first(o.a),b=first(o.b);o.ini=/[A-Za-z\u00c0-\u024f]/.test(a+b)?a.toUpperCase()+' & '+b.toUpperCase():a+' '+b}
 if(d.id==='birthday'){o.name=/[A-Za-z\u00c0-\u024f]$/.test(o.who)?o.who+'’s':o.who;delete o.who}
 if(d.id==='iftar'){o.city=/^[\u0000-\u024f\s]*$/.test(o.cityname)?'sunset in '+o.cityname:o.cityname;delete o.cityname;o.to=''}
 if(d.id==='eid'){const r=o.big!=='عید مبارک';o.en=r?'Ramadan Mubarak':'Eid Mubarak';o.ar=r?'':'تَقَبَّلَ اللّٰهُ مِنَّا وَمِنْكُمْ'}
 if(d.loc)o.locfont=/[\u0600-\u06ff]/.test(o.loc)?'Nastaliq':/[\u0900-\u097f]/.test(o.loc)?'TiroMarathi':'Cormorant';
 if(/[\u0600-\u06ff]/.test(o.a||''))o.amp='و';return {o,miss}}
/* preview: the design runs in a frame, this page tells it which moment to draw */
let ready=null;function load(next){mode=next;cancelAnimationFrame(raf);win=null;const f=$('v');window.FRAME_DETAILS=details().o;f.classList.add('wait');const u=UP+'d/'+d.id+'.html?'+(load.n=(load.n||0)+1);return new Promise(ok=>{ready=ok;try{f.contentWindow.location.replace(new URL(u,location.href))}catch{f.src=u}})}
window.frameReady=w=>{if(w!==$('v').contentWindow)return;win=w;w.MARK=!paid;fitZ();$('v').classList.remove('wait');if(ready){ready(w);ready=null}if(mode==='play')play();else if(mode==='still')w.paint(14)};
const fitZ=()=>{const z=Math.max(.35,Math.min(1,$('v').getBoundingClientRect().width*(devicePixelRatio||1)/1080));win.size(z)};
function play(){cancelAnimationFrame(raf);t0=0;const run=ms=>{if(!win||busy)return;if(!t0)t0=ms;const t=(ms-t0)/1000;win.paint(Math.min(t,LEN));if(t<LEN)raf=requestAnimationFrame(run)};if(matchMedia('(prefers-reduced-motion:reduce)').matches)win.paint(14);else raf=requestAnimationFrame(run)}
let wait=0;const later=()=>{clearTimeout(wait);wait=setTimeout(()=>{if(!busy)load('still')},380);old()};
function old(){if(shown){$('done').classList.add('old');$('oldnote').hidden=false}}
function say(s,bad){$('say').textContent=s;$('say').className=bad?'bad':''}
/* music: ready AAC sound, only copied into the file */
const tunes={};const tune=async n=>n==='none'?null:tunes[n]||(tunes[n]=window.adts(await (await fetch(UP+'m/'+n+'.aac')).arrayBuffer()));
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function encode(w,cw,ch,codec,sound,on){let fail=null,meta=null;const chunks=[],enc=new VideoEncoder({error:e=>{fail=e},output:(c,m)=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);chunks.push({data:b,key:c.type==='key',pts:Math.round(c.timestamp*FPS/1e6)});if(m&&m.decoderConfig)meta=m.decoderConfig}});
 enc.configure({codec,width:cw,height:ch,bitrate:cw>900?2400000:1400000,framerate:FPS,latencyMode:'quality',avc:{format:'avc'}});w.size(cw/1080);const N=FPS*LEN;
 for(let n=0;n<N;n++){if(fail)throw fail;w.paint(n/FPS);const f=new VideoFrame(w.cv,{timestamp:Math.round(n*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:n%48===0});f.close();if(n%3===0){on(n/N);await pause(0)}let k=0;while(enc.encodeQueueSize>5&&!fail&&k++<4000)await pause(4)}
 await enc.flush();enc.close();if(fail)throw fail;if(chunks.length!==N||!meta)throw new Error('frames '+chunks.length);
 return window.mp4({w:cw,h:ch,fps:FPS,avcC:new Uint8Array(meta.description),color:meta.colorSpace,chunks},sound)}
async function make(){const {miss}=details();if(miss.length){const e=$('f-'+miss[0].k);say('Please fill in: '+miss.map(f=>f.l.toLowerCase().replace('?','')).join(', ')+'.',1);e.focus();e.scrollIntoView({block:'center',behavior:'smooth'});return}
 if(!window.VideoEncoder||!window.VideoFrame){say('This browser cannot make videos. Please open this page in Chrome, Edge or a newer Safari.',1);return}
 clearTimeout(wait);busy=true;$('make').disabled=true;$('bar').hidden=false;document.querySelectorAll('#f input,#f select').forEach(e=>e.disabled=true);let lock=null;try{lock=await navigator.wakeLock.request('screen')}catch{}
 try{await load('make');const w=win,sound=await tune($('music').value),began=Date.now(),on=p=>{$('bar').value=p;const s=(Date.now()-began)/1000;say('Making your video: '+Math.round(p*100)+' %'+(p>.12?', about '+Math.max(1,Math.round(s/p-s))+' seconds left':'')+'. Please keep this page open.')};
  let blob=null,err=null;for(const [a,b,c] of [[1080,1920,'avc1.640028'],[1080,1920,'avc1.4d0028'],[1080,1920,'avc1.42e028'],[720,1280,'avc1.42e01f']]){try{const s=await VideoEncoder.isConfigSupported({codec:c,width:a,height:b,bitrate:3e6,framerate:FPS,avc:{format:'avc'}});if(!s.supported)continue;blob=await encode(w,a,b,c,sound,on);break}catch(e){err=e;console.warn('invite: '+c,e)}}
  if(!blob)throw err||new Error('no H.264 encoder');w.size(1);w.paint(14.9);const pic=await new Promise(r=>w.cv.toBlob(r,'image/jpeg',.93));fitZ();w.paint(14);show(blob,pic);say('')}
 catch(e){console.warn('invite failed',e);say('That did not work in this browser. Please try Chrome or Edge, or a newer phone.',1)}
 finally{busy=false;$('make').disabled=false;$('bar').hidden=true;document.querySelectorAll('#f input,#f select').forEach(e=>e.disabled=false);try{lock&&lock.release()}catch{}}}
function show(blob,pic){if(shown){URL.revokeObjectURL(shown.v);URL.revokeObjectURL(shown.p)}const {o}=details(),nm=[d.id==='eid'?'eid':d.occ.split(' ')[0],o.a||o.baby||o.host||o.fam||(o.name||'').replace(/’s$/,''),o.b].filter(Boolean).join('-').normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'invitation';
 const file=new File([blob],nm+'.mp4',{type:'video/mp4'}),jpg=new File([pic],nm+'.jpg',{type:'image/jpeg'});shown={v:URL.createObjectURL(file),p:URL.createObjectURL(jpg),file,jpg};$('film').src=shown.v;$('film').poster=shown.p;$('save').href=shown.v;$('save').download=file.name;$('savepic').href=shown.p;$('savepic').download=jpg.name;$('size').textContent='Ready: '+(blob.size/1048576).toFixed(1)+' MB, 15 seconds';
 let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch{}$('share').hidden=!can;$('done').hidden=false;$('done').classList.remove('old');$('oldnote').hidden=true;$('done').scrollIntoView({block:'start',behavior:'smooth'})}
$('share').onclick=()=>navigator.share({files:[shown.file]}).catch(()=>{});
$('make').onclick=make;$('again').onclick=()=>{if(win&&!busy)play()};$('end').onclick=()=>{if(win&&!busy){cancelAnimationFrame(raf);win.paint(14)}};
$('pick').onchange=e=>{if(busy)return;const same=['a','b','day','date','place'];const keep={};for(const k of same)if(vals[k])keep[k]=vals[k];d=D.find(x=>x.id===e.target.value);col=0;vals=keep;const day=d.must.find(f=>f.t==='day');if(day&&!vals[day.k])vals[day.k]=vals.day||vals.date||'';if(day)delete vals[day.k==='day'?'date':'day'];form();history.replaceState(null,'','#d='+d.id);old();load('play')};
$('cols').onchange=e=>{col=+e.target.value;if(d.id==='aqiqah'){delete vals.title;$('f-title').value=d.colours[col][1].title}old();load('play')};
$('music').onchange=old;
function sun(){const day=$('pickday').value,c=window.CITIES.find(x=>x[0].toLowerCase()===(vals.cityname||'').trim().toLowerCase());if(!d.sun||!c||!day)return;const h=PT.hm(PT.day({lat:c[2],lng:c[3],tz:c[4],method:c[5]},...day.split('-').map(Number)).maghrib)+' pm';vals.time=h;$('f-time').value=h}
$('f').oninput=e=>{const id=e.target.id;if(id==='pickday'){const f=d.must.find(f=>f.t==='day'),s=dayText(e.target.value,d.id!=='iftar');if(s){vals[f.k]=s;$('f-'+f.k).value=s}sun();later();return}if(!id.startsWith('f-'))return;vals[id.slice(2)]=e.target.value;if(id==='f-cityname')sun();later()};
$('f').onsubmit=e=>{e.preventDefault();make()};
/* paid version: a code from the shop takes the line at the bottom away */
function money(){const on=!!PAY.product;$('buy').hidden=!on||!!paid;$('hand').hidden=on;$('thanks').hidden=!paid;$('free').hidden=!!paid;if(on){$('buylink').href=PAY.url;document.querySelectorAll('.price').forEach(e=>e.textContent=PAY.price)}}
$('codeform').onsubmit=async e=>{e.preventDefault();const k=$('code').value.trim();$('codesay').textContent='Checking...';try{const r=await (await fetch('https://api.gumroad.com/v2/licenses/verify',{method:'POST',body:new URLSearchParams({product_id:PAY.product,license_key:k,increment_uses_count:'false'})})).json(),p=r.purchase||{},until=Date.parse(p.created_at)+PAY.days*864e5;if(!r.success||p.refunded||p.chargebacked||p.disputed)throw 'This code is not known. Please copy it again from your receipt.';if(!(until>Date.now()))throw 'This code was valid for '+PAY.days+' days and is over.';paid={until};try{localStorage.setItem('invite-code',JSON.stringify(paid))}catch{}money();$('codesay').textContent='';if(win)win.MARK=false;if(!busy)await load('still');old();say('Thank you! Now press "Make my video" once more: the line is gone.')}catch(x){$('codesay').textContent=typeof x==='string'?x:'The shop did not answer. Please try again in a minute.'}};
money();form();load(document.body.dataset.still?'still':'play')})();
