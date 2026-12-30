/* one day as a short film: 8 seconds, 1080 x 1920. Everything a visitor needs stands there from the first frame; behind it the moon rises and the windows light up one by one. The last picture is the still picture of the day. No sound on purpose. */
const FILM={w:1080,h:1920,fps:24,len:8};
function Film(s,n,out){const W=FILM.w,H=FILM.h,hz=1330,cv=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},c01=t=>Math.max(0,Math.min(1,t)),out3=t=>1-(1-c01(t))**3,soft=t=>(t=c01(t),t*t*(3-2*t));
 const lay=k=>{s.draw(n,k);const c=cv();c.getContext('2d').drawImage(s.c,0,0);return c},L={};for(const k of['sky','far','day','card','kind','foot'])L[k]=lay(k);
 out.width=W;out.height=H;const x=out.getContext('2d'),dusk=x.createLinearGradient(0,hz+40,0,hz*.18);dusk.addColorStop(0,'rgba(255,176,96,.62)');dusk.addColorStop(.45,'rgba(255,140,110,.28)');dusk.addColorStop(1,'rgba(255,140,120,0)');
 const T0=.5,T1=Math.min(5.2,1.6+n*.3),card={x:W*.1,y:744,w:W*.8,h:230};let had=-1;
 return t=>{const up=1-(1-c01(t/6))**2.2,a=up*Math.PI/2,lit=t>=T1?n:n*c01((t-T0)/(T1-T0));x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(L.sky,0,0);
  x.globalAlpha=1-soft(t/4.6);x.fillStyle=dusk;x.fillRect(0,0,W,H);x.globalAlpha=1;
  for(let i=0;i<150;i++){const on=.3+.7*soft((t-rnd(i+31)*3)/1.2),tw=1-.32*(.5+.5*Math.sin(t*(1.6+rnd(i+41)*2.4)+i));x.fillStyle=`rgba(255,246,220,${on*tw*(.25+rnd(i+5)*.7)})`;x.beginPath();x.arc(rnd(i+9)*W,rnd(i+77)*hz*.72,1+rnd(i+3)*2.4,0,7);x.fill()}
  moonAge(x,W/2+452*Math.max(0,Math.cos(a))**.35,1120-820*Math.sin(a),128,Math.min(n+.6,29.2));
  x.drawImage(L.far,0,Math.round(16*(1-up)));if(lit!==had){s.draw(n,'near',lit);had=lit}x.drawImage(s.c,0,Math.round(30*(1-up)));
  x.drawImage(L.day,0,0);x.drawImage(L.card,0,0);
  // a light runs over the golden frame, and the iftar half glows once when the last window is lit
  const g=c01((t-1.2)/1.3);if(g>0&&g<1){const X=card.x-260+g*(card.w+520),q=x.createLinearGradient(X-110,0,X+110,60);q.addColorStop(0,'rgba(255,250,225,0)');q.addColorStop(.5,'rgba(255,250,225,.85)');q.addColorStop(1,'rgba(255,250,225,0)');x.strokeStyle=q;x.lineWidth=5;x.beginPath();x.roundRect(card.x,card.y,card.w,card.h,34);x.stroke()}
  const p=c01((t-T1+.2)/1.5);if(p>0&&p<1){x.save();x.beginPath();x.roundRect(card.x+12,card.y+12,card.w-24,card.h-24,24);x.clip();x.globalCompositeOperation='lighter';const q=x.createRadialGradient(card.x+card.w*.75,card.y+120,10,card.x+card.w*.75,card.y+120,230),v=Math.sin(p*Math.PI);q.addColorStop(0,`rgba(255,190,90,${.42*v})`);q.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=q;x.fillRect(card.x,card.y,card.w,card.h);x.restore()}
  const k=(t-2.2)/1;if(k>0){x.globalAlpha=soft(k);x.drawImage(L.kind,0,Math.round(26*(1-out3(k))));x.globalAlpha=1}
  x.drawImage(L.foot,0,0)}}
/* H.264 in the browser -> MP4 (mp4.js). on(part) tells how far it is */
const canFilm=!!(window.VideoEncoder&&window.VideoFrame);let CODEC=null;
async function filmCodec(){if(CODEC)return CODEC;for(const c of['avc1.640028','avc1.4d0028','avc1.42e028'])try{if((await VideoEncoder.isConfigSupported({codec:c,width:FILM.w,height:FILM.h,bitrate:2.6e6,framerate:FILM.fps,avc:{format:'avc'}})).supported)return CODEC=c}catch{}throw new Error('no H.264 encoder')}
async function filmBlob(s,n,on=()=>{}){const codec=await filmCodec(),o=document.createElement('canvas'),paint=Film(s,n,o),N=FILM.fps*FILM.len,chunks=[];let fail=null,meta=null;const enc=new VideoEncoder({error:e=>{fail=e},output:(c,m)=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);chunks.push({data:b,key:c.type==='key',pts:Math.round(c.timestamp*FILM.fps/1e6)});if(m&&m.decoderConfig)meta=m.decoderConfig}});
 enc.configure({codec,width:FILM.w,height:FILM.h,bitrate:2.6e6,framerate:FILM.fps,latencyMode:'quality',avc:{format:'avc'}});
 for(let j=0;j<N;j++){if(fail)throw fail;paint(j/FILM.fps);const f=new VideoFrame(o,{timestamp:Math.round(j*1e6/FILM.fps),duration:Math.round(1e6/FILM.fps)});enc.encode(f,{keyFrame:j%48===0});f.close();if(j%6===0){on(j/N);await new Promise(k=>setTimeout(k,0))}let k=0;while(enc.encodeQueueSize>5&&!fail&&k++<4000)await new Promise(q=>setTimeout(q,4))}
 await enc.flush();enc.close();if(fail)throw fail;if(chunks.length!==N||!meta)throw new Error('only '+chunks.length+' of '+N+' pictures');on(1);return window.mp4({w:FILM.w,h:FILM.h,fps:FILM.fps,avcC:new Uint8Array(meta.description),color:meta.colorSpace,chunks},null)}
