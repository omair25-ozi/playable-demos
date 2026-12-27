// ---- the page of one sign (KIND comes from the page: opening-hours, iftar-menu or eid-notice)
const $=i=>document.getElementById(i),KEEP='ramadan-sign-'+KIND.id,CODE='ramadan-posts-code',SIZES={a4:[1080,1527.4],post:[1080,1350],story:[1080,1920]},MAX=12;
let logo=null,logoSrc='',paid=null,quiet=true,tm,busy=false;
try{const c=JSON.parse(localStorage.getItem(CODE));if(c&&c.until>Date.now())paid=c}catch{}
const val=n=>document.querySelector(`[name=${n}]:checked`).value,radio=(n,v)=>{const r=[...document.querySelectorAll(`[name=${n}]`)].find(x=>x.value==v);if(r)r.checked=true},one=v=>v.replace(/\s+/g,' ').trim(),say=t=>{$('say').textContent=t};
// fonts: Urdu/Arabic and Hindi letters are only loaded when somebody types them
const FONT={GreatVibes:[['GreatVibes','GreatVibes',{}]],Corm:[['Corm','CormorantGaramond',{weight:'300 700',featureSettings:"'lnum' 1"}],['Corm','CormorantGaramond-Italic',{weight:'300 700',style:'italic',featureSettings:"'lnum' 1"}]],Nast:[['Nast','NotoNastaliqUrdu',{weight:'400 700'}]],Tiro:[['Tiro','TiroMarathi',{}]]},got={};
const font=k=>got[k]=got[k]||Promise.all(FONT[k].map(([n,f,o])=>new FontFace(n,`url(../f/${f}.woff)`,o).load().then(q=>document.fonts.add(q)))).catch(e=>{got[k]=null;throw e});
const need=S=>{const t=JSON.stringify(S);return Promise.all([font('GreatVibes'),font('Corm'),/[\u0600-\u06ff]/.test(t)&&font('Nast'),/[\u0900-\u097f]/.test(t)&&font('Tiro')])};
// ---- the lines
const rowsNow=()=>[...document.querySelectorAll('#rows .r')].map(r=>[...r.querySelectorAll('input')].map(i=>one(i.value)));
function addRow(a='',b='',focus){const n=$('rows').children.length;if(n>=MAX)return;const d=document.createElement('div');d.className='r';d.innerHTML=`<input maxlength="60" aria-label="${KIND.left}"><input maxlength="40" aria-label="${KIND.right}"><button type="button" aria-label="Remove this line">×</button>`;const [p,q]=d.querySelectorAll('input');p.value=a;q.value=b;d.querySelector('button').onclick=()=>{const nx=d.nextElementSibling||d.previousElementSibling;d.remove();count();draw();(nx?nx.querySelector('input'):$('add')).focus()};d.addEventListener('input',draw);$('rows').appendChild(d);count();if(focus)p.focus()}
const count=()=>{const n=$('rows').children.length;$('add').disabled=n>=MAX;$('full').hidden=n<MAX};
$('add').onclick=()=>{addRow('','',1);draw()};
const data=(size,free,k=1)=>({top:one($('top').value),head:one($('head').value),sub:one($('sub').value),rows:rowsNow(),note:one($('note').value),org:one($('org').value),line:one($('line').value),look:val('k'),w:SIZES[size][0],h:SIZES[size][1],k,free:free?KIND.id:''});
// ---- logo: made small, stays in this browser
function setLogo(src){if(!src){logo=null;logoSrc='';$('nologo').hidden=true;draw();return}const i=new Image();i.onerror=()=>{$('elogo').hidden=false;$('elogo').textContent='I cannot read this picture. Please use a JPG or PNG file.'};i.onload=()=>{const w=i.naturalWidth||300,h=i.naturalHeight||300,k=Math.min(1,520/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);logo=c;logoSrc=c.toDataURL('image/png');$('nologo').hidden=false;$('elogo').hidden=true;draw()};i.src=src}
$('logo').onchange=()=>{const f=$('logo').files[0];if(!f)return;const r=new FileReader();r.onload=()=>setLogo(r.result);r.onerror=()=>{$('elogo').hidden=false;$('elogo').textContent='The file could not be opened.'};r.readAsDataURL(f)};
$('nologo').onclick=()=>{$('logo').value='';setLogo('')};
// ---- drawing
let run=0;function draw(){keep();clearTimeout(tm);tm=setTimeout(async()=>{const me=++run,S=data(val('z'),!paid,.75);try{await need(S)}catch{say('The letters could not be loaded. Please check your connection and reload the page.');return}if(me!==run)return;Sign($('big'),S,logo);document.body.dataset.drawn=me},120)}
document.querySelectorAll('[name=z],[name=k]').forEach(r=>r.addEventListener('change',draw));
const TEXT=['top','head','sub','note','org','line'];for(const i of TEXT)$(i).addEventListener('input',()=>{const f=$(i).parentElement.querySelector('.full');if(f)f.hidden=$(i).value.length<$(i).maxLength;draw()});
// ---- saving
const touch=()=>matchMedia('(pointer:coarse)').matches,name=e=>`${KIND.id}-${(one($('org').value).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'2027').slice(0,40)}.${e}`;
const give=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const jpeg=async(size,k)=>{const S=data(size,!paid,k),c=document.createElement('canvas');await need(S);Sign(c,S,logo);const b=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('no picture')),'image/jpeg',.92));return {b,w:c.width,h:c.height}};
// a small PDF: one A4 page with the picture in 300 dots per inch
async function pdf(){const p=await jpeg('a4',2480/1080),img=new Uint8Array(await p.b.arrayBuffer()),enc=new TextEncoder(),out=[],at=[];let n=0;const put=u=>{u=typeof u==='string'?enc.encode(u):u;out.push(u);n+=u.length},obj=(i,s)=>{at[i]=n;put(`${i} 0 obj\n${s}\nendobj\n`)},q='q 595.28 0 0 841.89 0 0 cm /I Do Q';
 put('%PDF-1.4\n%\u00e2\u00e3\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
 at[4]=n;put(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n`);put(img);put('\nendstream\nendobj\n');obj(5,`<</Length ${q.length}>>\nstream\n${q}\nendstream`);
 const x=n;put('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(at[i]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
async function save(kind){if(busy)return;busy=true;for(const b of['pdf','pic'])$(b).disabled=true;say('One moment...');try{const b=kind==='pdf'?await pdf():(await jpeg(val('z'),val('z')==='a4'?2:1)).b,n=name(kind==='pdf'?'pdf':'jpg');
  let done=false;if(kind!=='pdf'&&touch()&&navigator.canShare){const f=new File([b],n,{type:'image/jpeg'});if(navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});done=true}catch(e){if(e.name==='AbortError')done=true}}
  if(!done)give(b,n);say(done?'':kind==='pdf'?'The PDF is saved. Print it on A4, "fit to page".':'The picture is saved.')}catch(e){say('This browser could not save it. Please try Chrome.')}busy=false;for(const b of['pdf','pic'])$(b).disabled=false}
$('seeit').onclick=()=>$('big').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
$('pdf').onclick=()=>save('pdf');$('pic').onclick=()=>save('pic');
const words=()=>{const S=data('a4');return [[S.top,S.head].filter(Boolean).join(' '),S.sub,'',...S.rows.filter(r=>r[0]||r[1]).map(r=>r.filter(Boolean).join(': ')),'',S.note,'',S.org,S.line].join('\n').replace(/\n{3,}/g,'\n\n').trim()};
$('copy').onclick=async()=>{const t=words();try{await navigator.clipboard.writeText(t);say('The words are copied. Paste them into WhatsApp or your Google profile.')}catch{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();say(ok?'The words are copied.':'This browser does not allow copying.')}};
// ---- remember what was typed, in this browser only
function keep(){if(quiet)return;try{localStorage.setItem(KEEP,JSON.stringify({f:Object.fromEntries(TEXT.map(i=>[i,$(i).value])),rows:rowsNow(),k:val('k'),z:val('z'),logo:logoSrc}))}catch{}}
$('clear').onclick=()=>{try{localStorage.removeItem(KEEP)}catch{}location.hash='';location.reload()};
// ---- start: a link (#n=Name&t=Address), what was typed before, or the example. The name and logo of the posts page are used too
(()=>{const q=new URLSearchParams(location.hash.slice(1));let h=null,o=null;try{h=JSON.parse(localStorage.getItem(KEEP));o=JSON.parse(localStorage.getItem('ramadan-posts'))}catch{}
 const old=h&&h.f&&Array.isArray(h.rows)&&!q.get('n'),src=old?{...h.f,rows:h.rows}:KIND.start;for(const i of TEXT)$(i).value=String(src[i]||'').slice(0,$(i).maxLength);
 if(!old){if(q.get('n')){$('org').value=q.get('n').slice(0,60);$('line').value=(q.get('t')||'').slice(0,80)}else if(o&&o.f&&o.f.org){$('org').value=String(o.f.org).slice(0,60);$('line').value=String(o.f.line||'').slice(0,80)}}
 for(const r of (src.rows||[]).slice(0,MAX))addRow(String(r[0]||'').slice(0,60),String(r[1]||'').slice(0,40));radio('k',q.get('k')||(old&&h.k)||KIND.start.look);if(old&&h.z)radio('z',h.z);
 $('kept').hidden=!old;quiet=false;const L=old?h.logo:o&&!q.get('n')&&o.logo;if(L&&String(L).startsWith('data:image/'))setLogo(L);else draw()})();
