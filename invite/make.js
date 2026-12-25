/* Invitation maker. Everything happens in this browser: names are typed, drawn and turned into a video here. Nothing is sent. */
(()=>{const $=i=>document.getElementById(i),UP=document.body.dataset.up||'',D=window.DESIGNS,FPS=24,LEN=15,PAY=window.PAY;
/* the same design can carry the words of another occasion: window.PRE = {design:{field:words}}; "?words" is only an example, "-" makes the field optional */
const PRE=window.PRE||{};for(const x of D){const p=PRE[x.id];if(!p)continue;for(const f of [...x.must,...x.more])if(p['L:'+f.k])f.l=p['L:'+f.k];if(p.occ){x.occ=p.occ;x.full=1}for(const f of [...x.must]){const v=p[f.k];if(v===undefined)continue;f.p=v.replace(/^-/,'');if(v[0]==='-'){x.must.splice(x.must.indexOf(f),1);x.more.unshift(f);x.short=1}}
 for(const f of x.more){const v=p[f.k];if(v===undefined||f.p&&v[0]==='-')continue;delete f.n;if(v[0]==='?'){f.d='';f.p=v.slice(1)}else f.d=v}if(p.title)for(const c of x.colours)if(c[1].title)c[1].title=p.title}
const lead=D.findIndex(x=>x.id===document.body.dataset.first);if(document.body.dataset.up&&lead>0)D.unshift(D.splice(lead,1)[0]);
const hash=new URLSearchParams(location.hash.slice(1));let d=D.find(x=>x.id===(hash.get('d')||document.body.dataset.first))||D[0],col=+(hash.get('c')||document.body.dataset.col)||0,vals={},win=null,mode='still',t0=0,raf=0,busy=false,shown=null,paid=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),cut=(s,m)=>[...s.replace(/\s+/g,' ').trim()].slice(0,m||60).join('');
const dayText=(s,y)=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s);if(!m)return '';const x=new Date(Date.UTC(+m[1],m[2]-1,+m[3])),f=o=>new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...o}).format(x);return f({weekday:'long'})+', '+x.getUTCDate()+' '+f({month:'long'})+(y?' '+m[1]:'')};
/* the words stay in this browser: nothing is lost when the design changes or the page is opened again */
/* names travel between all occasions; day, time, place and last line only between the designs of one page */
const PG='@'+((location.pathname.match(/invite\/([^/.]+)\//)||[])[1]||''),ISO='iso'+PG,SH={a:'a',b:'b',date:'day'+PG,day:'day'+PG,place:'place'+PG,time:'time'+PG,rsvp:'last'+PG,reply:'last'+PG},KEY=x=>(PRE[x.id]?x.occ+':':'')+x.id;let mem={},shared={},own=false;
const load0=s=>{s=JSON.parse(s||'null');if(s){mem=s.mem||{};shared=s.shared||{};own=!!s.own}};try{load0(localStorage.getItem('invite-text'))}catch{}try{if(hash.get('w')){load0(hash.get('w'));history.replaceState(null,'','#d='+d.id+'&c='+col)}}catch{}
const pack=()=>JSON.stringify({mem,shared,own}),used=()=>Object.keys(shared).length||Object.values(mem).some(v=>Object.keys(v).length);
function keep(){mem[KEY(d)]=vals;try{localStorage.setItem('invite-text',pack())}catch{}$('reset').hidden=!used()}
function take(){vals={...(mem[KEY(d)]||{})};for(const f of [...d.must,...d.more]){const s=SH[f.k];if(s&&shared[s]!==undefined&&!(f.k==='time'&&d.sun))vals[f.k]=shared[s]}const f=d.must.find(f=>f.t==='day');if(f&&shared[ISO]&&(!vals[f.k]||[0,1].some(y=>dayText(shared[ISO],y)===vals[f.k])))vals[f.k]=dayText(shared[ISO],d.id!=='iftar')}
/* a day typed by hand: find the date in it and compare the weekday */
const MONTHS='january february march april may june july august september october november december'.split(' ');
function parseDay(s){let m=/(\d{1,2})(?:st|nd|rd|th)?[\s.,-]+(?:of\s+)?([a-z]{3,9})\.?(?:,?\s*(\d{4}))?/i.exec(s||''),dd,mo,y;const mon=w=>MONTHS.findIndex(n=>n.startsWith(w.toLowerCase())||w.toLowerCase()==='sept'&&n==='september');
 if(m&&(mo=mon(m[2]))>=0){dd=+m[1];y=+m[3]}else{m=/([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?!\d)(?:,?\s*(\d{4}))?/i.exec(s||'');if(!m||(mo=mon(m[1]))<0)return null;dd=+m[2];y=+m[3]}
 if(!y){y=new Date().getFullYear();if(Date.UTC(y,mo,dd)<Date.now()-2*864e5)y++}const x=new Date(Date.UTC(y,mo,dd));if(x.getUTCDate()!==dd)return null;const iso=x.toISOString().slice(0,10),w=/\b(sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/i.exec(s),real=dayText(iso,1);return {iso,wrong:w&&real.slice(0,3).toLowerCase()!==w[1].slice(0,3).toLowerCase()?real:''}}
const town=()=>window.CITIES.find(x=>x[0].toLowerCase()===(vals.cityname||'').trim().toLowerCase()),shift=c=>c&&/Dubai|Morocco/.test(c[5]);
try{const s=JSON.parse(localStorage.getItem('invite-code')||'null');if(s&&s.until>Date.now())paid=s}catch{}
$('pick').innerHTML=D.map(x=>`<label><input type="radio" name="d" value="${x.id}"><img src="${UP}t/${x.id}.jpg" width="180" height="320" alt="" loading="lazy"><b>${x.occ}</b><small>${x.name}</small></label>`).join('');
function row(f,more){const id='f-'+f.k,v=vals[f.k]!==undefined?vals[f.k]:f.d||'',ph=f.p?` placeholder="${esc(f.p)}"`:'';
 if(f.o)return `<div><label for="${id}">${f.l}</label><select id="${id}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${b}</option>`).join('')}</select></div>`;
 const inp=`<input type="text" id="${id}" value="${esc(v)}" maxlength="${f.m||60}"${ph}${f.ar?' dir="rtl" lang="ar"':' dir="auto"'}${f.list?' list="towns"':''}${more?'':' required'} autocomplete="off"><small class="note" id="n-${f.k}" role="status"></small>`+(f.n?`<small class="mean">${f.d===v?'Means: '+esc(f.n):''}</small>`:'');
 return `<div${f.t==='day'?' class="wide"':''}><label for="${id}">${f.l}</label>${f.t==='day'?`<div class="day"><input type="date" id="pickday" aria-label="Choose the day" min="2026-12-01" max="2029-12-31">${inp}</div>`:inp}</div>`}
function form(){take();$('must').innerHTML=d.must.map(f=>row(f)).join('');$('more').innerHTML=d.more.map(f=>row(f,1)).join('');
 $('cols').innerHTML=d.colours.length?d.colours.map((c,i)=>`<label><input type="radio" name="c" value="${i}"${i===col?' checked':''}><span>${c[0]}</span></label>`).join(''):'';$('colbox').hidden=!d.colours.length;
 $('music').value=d.music;document.querySelector(`#pick input[value=${d.id}]`).checked=true;$('hint').textContent='';$('foreign').hidden=!d.more.some(f=>f.n&&(vals[f.k]===undefined||vals[f.k]===f.d));if($('pickday'))$('pickday').value=shared[ISO]||'';checkDay();$('reset').hidden=!used();smart();
 $('towns').innerHTML=d.sun?window.CITIES.map(c=>`<option value="${c[0]}">${c[1]}`).join(''):'';sun();const p=$('pick'),l=p.querySelector('input:checked').parentElement;p.scrollLeft=Math.max(0,l.offsetLeft-p.offsetLeft-20)}
function checkDay(){const f=d.must.find(f=>f.t==='day'),n=f&&$('n-'+f.k);if(!n)return;const p=parseDay(vals[f.k]);n.textContent=p&&p.wrong?'Please check: this date is '+p.wrong+'.':''}
const grown=()=>{const n=/\d+/.exec(vals.what||'');return n?+n[0]>=16:(d.colours[col]||[])[0]==='Gold'};const ownLine=f=>d.id==='birthday'&&!PRE.birthday&&grown()?'Good food, music and old friends':f.d||'';
function smart(){if(d.id==='birthday'&&vals.line===undefined){const f=d.more.find(f=>f.k==='line');$('f-line').value=ownLine(f)}}
const first=s=>{s=s.trim();if(!s)return '';if(window.Intl&&Intl.Segmenter)for(const g of new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s))return g.segment;return [...s][0]};
function details(){const o={},miss=[];for(const f of d.must){const v=cut(vals[f.k]||'',f.m);if(!v)miss.push(f);o[f.k]=v||f.p}for(const f of d.more)o[f.k]=vals[f.k]!==undefined?cut(vals[f.k],f.m):f.k==='line'?ownLine(f):f.d||'';if(o.place)o.place=o.place.replace(/\b([A-Z]{1,2}\d[A-Z\d]?) (\d[A-Z]{2})\b/g,'$1\u00a0$2');
 const c=d.colours[col]?d.colours[col][1]:{};if(c.title&&vals.title===undefined)o.title=c.title;for(const k in c)if(k!=='title')o[k]=c[k];
 if(d.short&&!o.time){o.time=o.place;o.place=''}
 if(d.ini){const a=first(o.a),b=first(o.b);o.ini=/[A-Za-z\u00c0-\u024f]/.test(a+b)?a.toUpperCase()+' & '+b.toUpperCase():a+' '+b}
 if(d.id==='birthday'){const m=/^(\d{1,3})(?:st|nd|rd|th)?$/i.exec(o.what);if(m){const n=+m[1],h=n%100;o.what=n+(h>10&&h<14?'th':['th','st','nd','rd'][n%10]||'th')+(PRE.birthday?' Anniversary':' Birthday')}
  o.name=/[A-Za-z\u00c0-\u024f]$/.test(o.who)?o.who+'’s':o.who;delete o.who}
 if(d.id==='iftar'){o.city=!own&&/^[\u0000-\u024f\s]*$/.test(o.cityname)?(shift(town())?'iftar time in ':'sunset in ')+o.cityname:o.cityname;delete o.cityname;o.to=''}
 if(d.id==='eid'){const r=o.big!=='عید مبارک';o.en=r?'Ramadan Mubarak':'Eid Mubarak';o.ar=r?'':'تَقَبَّلَ اللّٰهُ مِنَّا وَمِنْكُمْ'}
 if(d.loc)o.locfont=/[\u0600-\u06ff]/.test(o.loc)?'Nastaliq':/[\u0900-\u097f]/.test(o.loc)?'TiroMarathi':'Cormorant';
 if(/[\u0600-\u06ff]/.test(o.a||''))o.amp='و';
 if(d.cv){const lat=/[A-Za-z\u00c0-\u024f]/,two=[o.a,o.b].filter(Boolean).join(' '+(o.amp||'&')+' '),who=o.fam||o.host||o.baby||o.name||two;let s=d.id==='birthday'?o.name:d.id==='eid'?o.en:d.id==='iftar'?o.head:d.full&&d.id!=='mehndi'?d.occ:{envelope:o.bis?'Nikah':'Wedding',peacock:'Wedding',aqiqah:'Aqiqah'}[d.id]||o.title;if(d.id!=='birthday'&&!lat.test(who)&&lat.test(s))s='';o.cover={st:[...d.cv.slice(0,4),d.cv[4],d.cv[5]],t:[s,d.id==='birthday'?o.what:who,...(o.a&&o.b?[o.a,(o.amp||'&')+' '+o.b]:[])]}}
 return {o,miss}}
/* preview: the design runs in a frame, this page tells it which moment to draw */
let ready=null;function load(next){mode=next;cancelAnimationFrame(raf);win=null;const f=$('v');window.FRAME_DETAILS=details().o;f.classList.add('wait');const u=UP+'d/'+d.id+'.html?'+(load.n=(load.n||0)+1);return new Promise(ok=>{ready=ok;try{f.contentWindow.location.replace(new URL(u,location.href))}catch{f.src=u}})}
window.frameReady=w=>{if(w!==$('v').contentWindow||w.location.search!=='?'+load.n)return; // an older preview may still answer: only the newest counts
 win=w;w.MARK=!paid;fitZ();$('v').classList.remove('wait');if(ready){ready(w);ready=null}if(mode==='play')play();else if(mode==='still')w.paint(14)};
const fitZ=()=>{const z=Math.max(.35,Math.min(1,$('v').getBoundingClientRect().width*(devicePixelRatio||1)/1080));win.size(z)};
function play(force){cancelAnimationFrame(raf);t0=0;const run=ms=>{if(!win||busy)return;if(!t0)t0=ms;const t=(ms-t0)/1000;win.paint(Math.min(t,LEN));if(t<LEN)raf=requestAnimationFrame(run)};if(!force&&matchMedia('(prefers-reduced-motion:reduce)').matches)win.paint(14);else raf=requestAnimationFrame(run)}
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
 if(!canFilm){clearTimeout(wait);await load('make');win.size(1);win.paint(14.9);const pic=await new Promise(r=>win.cv.toBlob(r,'image/jpeg',.93));fitZ();show(null,pic);say('This browser can only make the picture. For the video please open the page in Chrome, Edge or a newer Safari.',1);return}
 clearTimeout(wait);busy=true;say('Getting ready...');$('make').disabled=true;$('bar').hidden=false;document.querySelectorAll('#f input,#f select').forEach(e=>e.disabled=true);let lock=null;try{lock=await navigator.wakeLock.request('screen')}catch{}
 try{await load('make');const w=win,sound=await tune($('music').value),began=Date.now(),on=p=>{$('bar').value=p;const s=(Date.now()-began)/1000;say('Making your video: '+Math.round(p*100)+' %'+(p>.12?', about '+Math.max(1,Math.round(s/p-s))+' seconds left':'')+'. Please keep this page open.')};
  let blob=null,err=null;for(const [a,b,c] of [[1080,1920,'avc1.640028'],[1080,1920,'avc1.4d0028'],[1080,1920,'avc1.42e028'],[720,1280,'avc1.42e01f']]){try{const s=await VideoEncoder.isConfigSupported({codec:c,width:a,height:b,bitrate:3e6,framerate:FPS,avc:{format:'avc'}});if(!s.supported)continue;blob=await encode(w,a,b,c,sound,on);break}catch(e){err=e;console.warn('invite: '+c,e)}}
  if(!blob)throw err||new Error('no H.264 encoder');w.size(1);w.paint(14.9);const pic=await new Promise(r=>w.cv.toBlob(r,'image/jpeg',.93));fitZ();w.paint(14);show(blob,pic);say('Your video is ready. You find it below.')}
 catch(e){console.warn('invite failed',e);say('That did not work in this browser. Please try Chrome or Edge, or a newer phone. Your words are kept.',1);warn('The video did not work here.')}
 finally{busy=false;$('make').disabled=false;$('bar').hidden=true;document.querySelectorAll('#f input,#f select').forEach(e=>e.disabled=false);try{lock&&lock.release()}catch{}}}
function show(blob,pic){if(shown){URL.revokeObjectURL(shown.v);URL.revokeObjectURL(shown.p)}const {o}=details(),nm=[d.id==='eid'?(o.en||'eid').split(' ')[0]:d.full?d.occ:d.occ.split(' ')[0],o.a||o.baby||o.host||o.fam||(o.name||'').replace(/’s$/,''),o.b].filter(Boolean).join('-').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'invitation';
 const film=!!blob;for(const i of ['save','film'])$(i).hidden=!film;$('still').hidden=film;$('donehead').textContent=film?'Your invitation is ready':'Your picture is ready';const file=new File([blob||pic],nm+(film?'.mp4':'.jpg'),{type:film?'video/mp4':'image/jpeg'}),jpg=new File([pic],nm+'.jpg',{type:'image/jpeg'});shown={v:URL.createObjectURL(file),p:URL.createObjectURL(jpg),file,jpg};if(film)$('film').src=shown.v;$('still').src=shown.p;$('film').poster=shown.p;$('save').href=shown.v;$('save').download=file.name;$('savepic').href=shown.p;$('savepic').download=jpg.name;$('size').textContent=film?'Ready: '+(blob.size/1048576).toFixed(1)+' MB, 15 seconds':'Ready: a picture, 1080 x 1920';
 let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch{}$('share').hidden=!can;$('done').hidden=false;$('done').classList.remove('old');$('oldnote').hidden=true;$('donehead').focus({preventScroll:true});$('done').scrollIntoView({block:'start',behavior:'smooth'})}
$('share').onclick=()=>navigator.share({files:[shown.file]}).catch(()=>{});
$('make').onclick=make;$('again').onclick=()=>{if(win&&!busy)play(1)};$('end').onclick=()=>{if(win&&!busy){cancelAnimationFrame(raf);win.paint(14)}};
$('pick').onchange=e=>{if(busy)return;mem[KEY(d)]=vals;d=D.find(x=>x.id===e.target.value);col=0;form();keep();history.replaceState(null,'','#d='+d.id);old();load('play')};
$('cols').onchange=e=>{col=+e.target.value;if(d.id==='aqiqah'&&vals.title===undefined)$('f-title').value=d.colours[col][1].title;smart();old();load('play')};
$('music').onchange=old;
/* iftar: the time comes from the city and the day, never from an older choice; a time typed by hand stays, but we say so */
function sun(){if(!d.sun)return;const c=town(),day=$('pickday').value,n=(vals.cityname||'').trim(),h=c&&day?PT.hm(PT.day({lat:c[2],lng:c[3],tz:c[4],method:c[5]},...day.split('-').map(Number)).maghrib)+' pm':'';
 if(!own){vals.time=h;$('f-time').value=h}const when=day?dayText(day).replace(/^\w+, /,''):'',H=$('hint');H.className='';
 if(h&&own){H.textContent='You typed '+vals.time+' yourself. We calculate '+h+' for '+c[0]+', '+c[1]+' on '+when+'. Empty the time field to use it.';if(vals.time.replace(/\s/g,'').toLowerCase()!==h.replace(' ',''))H.className='bad'}
 else if(h)H.textContent=(shift(c)?'Iftar time':'Sunset')+' in '+c[0]+', '+c[1]+' on '+when+': '+h+'. Please compare it with your mosque. If they use another time, type it.';
 else if(own)H.textContent='You typed '+vals.time+' yourself. Please make sure that it is right for this day and place.';
 else if(n&&!c){H.textContent='We do not know this city yet. Choose one from the list, or type the iftar time of your mosque yourself.';H.className='bad'}
 else if(n&&vals.day&&!day){H.textContent='We cannot read this day. Please choose it with the calendar, or type the iftar time yourself.';H.className='bad'}
 else H.textContent='Choose the day and your city: the sunset time is filled in for you.'}
$('f').oninput=e=>{const id=e.target.id,k=id.slice(2);if(id==='pickday'){const f=d.must.find(f=>f.t==='day'),s=dayText(e.target.value,d.id!=='iftar');if(s){vals[f.k]=s;$('f-'+f.k).value=s;shared[SH.day]=s;shared[ISO]=e.target.value}checkDay();sun();keep();later();return}if(!id.startsWith('f-'))return;vals[k]=e.target.value;const f=[...d.must,...d.more].find(f=>f.k===k);
 if(f.t==='day'){const p=parseDay(vals[k]);shared[ISO]=p?p.iso:'';$('pickday').value=shared[ISO];checkDay()}else{const n=$('n-'+k);if(n)n.textContent=f.m&&e.target.value.length>=f.m?'This line is full: '+f.m+' letters.':''}
 const mean=e.target.parentElement.querySelector('.mean');if(mean)mean.textContent=vals[k]===f.d?'Means: '+f.n:'';
 if(d.sun&&k==='time')own=!!vals.time.trim();if(SH[k]&&!(k==='time'&&d.sun))shared[SH[k]]=vals[k];if(k==='what')smart();sun();keep();later()};
$('reset').onclick=()=>{if(busy)return;mem={};shared={};own=false;vals={};try{localStorage.removeItem('invite-text')}catch{}form();old();load('still');$('must').querySelector('input').focus()};
/* other apps and old browsers: say it before the work, and let the words travel in the link (the part after # is not sent to any server) */
const canFilm=!!(window.VideoEncoder&&window.VideoFrame);function warn(s){$('cannottext').textContent=s+' You can take your words with you: copy this link and open it in Chrome.';$('cannot').hidden=false}
$('copy').onclick=async()=>{mem[KEY(d)]=vals;const u=location.href.split('#')[0]+'#d='+d.id+'&c='+col+'&w='+encodeURIComponent(pack());try{await navigator.clipboard.writeText(u);$('copied').textContent='Copied. It holds what you typed, so give it only to people who may read it.'}catch{$('copied').innerHTML='<input type="text" readonly aria-label="Link">';$('copied').firstChild.value=u;$('copied').firstChild.select()}};
if(!canFilm)warn('This browser can only save your invitation as a picture. For the video you need Chrome, Edge or a newer Safari.');else if(/FBAN|FBAV|Instagram|; wv\)|Line\//.test(navigator.userAgent))warn('You are inside another app, and saving a video often fails there.');
/* phones: a small preview stays on the screen while you type */
if(window.IntersectionObserver){const S=document.querySelector('.side'),mini=()=>{const r=S.getBoundingClientRect(),f=$('must').getBoundingClientRect(),g=document.querySelector('.go').getBoundingClientRect();S.classList.toggle('mini',innerWidth<=720&&r.bottom<230&&g.bottom>0&&f.top<innerHeight)};addEventListener('scroll',mini,{passive:true});addEventListener('resize',mini);document.querySelector('.phone').onclick=()=>{if(S.classList.contains('mini'))S.scrollIntoView({block:'center',behavior:'smooth'})}}
$('f').onsubmit=e=>{e.preventDefault();make()};
/* paid version: a code from the shop takes the line at the bottom away */
function money(){const on=!!PAY.product;$('buy').hidden=!on||!!paid;$('hand').hidden=on;$('thanks').hidden=!paid;$('free').hidden=!!paid;if(on){$('buylink').href=PAY.url;document.querySelectorAll('.price').forEach(e=>e.textContent=PAY.price)}}
$('codeform').onsubmit=async e=>{e.preventDefault();const k=$('code').value.trim();$('codesay').textContent='Checking...';try{const r=await (await fetch('https://api.gumroad.com/v2/licenses/verify',{method:'POST',body:new URLSearchParams({product_id:PAY.product,license_key:k,increment_uses_count:'false'})})).json(),p=r.purchase||{},until=Date.parse(p.created_at)+PAY.days*864e5;if(!r.success||p.refunded||p.chargebacked||p.disputed)throw 'This code is not known. Please copy it again from your receipt.';if(!(until>Date.now()))throw 'This code was valid for '+PAY.days+' days and is over.';paid={until};try{localStorage.setItem('invite-code',JSON.stringify(paid))}catch{}money();$('codesay').textContent='';if(win)win.MARK=false;if(!busy)await load('still');old();say('Thank you! Now press "Make my video" once more: the line is gone.')}catch(x){$('codesay').textContent=typeof x==='string'?x:'The shop did not answer. Please try again in a minute.'}};
money();form();load(document.body.dataset.still?'still':'play')})();
