/* A small MP4 writer (H.264 video + ready AAC sound), own code. Makes one file with the index in front, so WhatsApp and phones play it at once. */
(function(){
const u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>8&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0)),z=n=>new Array(n).fill(0);
function join(a){let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);n=0;for(const x of a){o.set(x,n);n+=x.length}return o}
const box=(t,...p)=>{const b=join(p.map(x=>x instanceof Uint8Array?x:Uint8Array.from(x)));return join([Uint8Array.from(u32(b.length+8)),Uint8Array.from(str(t)),b])},full=(t,v,f,...p)=>box(t,[v,f>>16&255,f>>8&255,f&255],...p);
const table=(rows)=>{const o=new Uint8Array(rows.length*4),d=new DataView(o.buffer);rows.forEach((n,i)=>d.setUint32(i*4,n>>>0));return o},runs=a=>{const o=[];for(const x of a){const l=o[o.length-1];if(l&&l[1]===x)l[0]++;else o.push([1,x])}return o};
const matrix=[...u32(65536),...z(12),...u32(65536),...z(12),...u32(1073741824)];
/* ADTS file (.aac) -> single AAC frames */
window.adts=function(buf){const b=new Uint8Array(buf),f=[];let i=0,h=null;while(i+7<b.length&&b[i]===255&&(b[i+1]&240)===240){const len=(b[i+3]&3)<<11|b[i+4]<<3|b[i+5]>>5,head=b[i+1]&1?7:9;if(!h){const p=(b[i+2]>>6)+1,s=b[i+2]>>2&15,c=(b[i+2]&1)<<2|b[i+3]>>6;h={asc:[p<<3|s>>1,(s&1)<<7|c<<3],rate:[96000,88200,64000,48000,44100,32000,24000,22050,16000][s],ch:c}}f.push(b.slice(i+head,i+len));i+=len}return {...h,frames:f}};
/* v: {w,h,fps,avcC,color,chunks:[{data,key,pts}]} pts in frames; a: result of adts() or null */
window.mp4=function(v,a){const TS=1000*v.fps,DUR=1000,n=v.chunks.length,secs=n/v.fps;let shift=0;const cts=v.chunks.map((c,i)=>c.pts-i);shift=-Math.min(0,...cts);const move=cts.some(x=>x!==0);
 const tr=[{ts:TS,d:v.chunks.map(c=>c.data),per:v.fps}];if(a){const m=Math.min(a.frames.length,Math.floor(secs*a.rate/1024));tr.push({ts:a.rate,d:a.frames.slice(0,m),per:Math.round(a.rate/1024)})}
 /* one second of picture, one second of sound, ... */
 const data=[],S=Math.ceil(secs);let at=0;tr.forEach(t=>{t.off=[];t.cnt=[]});for(let s=0;s<=S;s++)tr.forEach((t,k)=>{const from=s*t.per,to=s===S?t.d.length:Math.min(t.d.length,from+t.per);if(from>=to)return;t.off.push(at);t.cnt.push(to-from);for(let i=from;i<to;i++){data.push(t.d[i]);at+=t.d[i].length}});
 const ms=Math.round(secs*1000);
 const stbl=(t,entry,stts,extra)=>head=>{const sc=[];t.cnt.forEach((c,i)=>{if(!i||c!==t.cnt[i-1])sc.push(i+1,c,1)});return box('stbl',full('stsd',0,0,u32(1),entry),full('stts',0,0,u32(stts.length),table(stts.flat())),...extra,full('stsc',0,0,u32(sc.length/3),table(sc)),full('stsz',0,0,u32(0),u32(t.d.length),table(t.d.map(x=>x.length))),full('stco',0,0,u32(t.off.length),table(t.off.map(o=>o+head))))};
 const trak=(id,w,h,sound,ts,len,hd,name,media,st,edit)=>head=>box('trak',full('tkhd',0,3,z(8),u32(id),z(4),u32(ms),z(8),u16(0),u16(0),u16(sound?256:0),z(2),matrix,u32(w*65536),u32(h*65536)),box('edts',full('elst',0,0,u32(1),u32(ms),u32(edit),u32(65536))),box('mdia',full('mdhd',0,0,z(8),u32(ts),u32(len),u16(0x55c4),z(2)),full('hdlr',0,0,z(4),str(hd),z(12),str(name),[0]),box('minf',media,box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),st(head))));
 const c=v.color,colr=c&&c.matrix?[box('colr',str('nclx'),u16({bt709:1,bt470bg:5,smpte170m:6}[c.primaries]||1),u16({bt709:1,smpte170m:6,'iec61966-2-1':13}[c.transfer]||1),u16({bt709:1,bt470bg:5,smpte170m:6}[c.matrix]||1),[c.fullRange?128:0])]:[];
 const avc1=box('avc1',z(6),u16(1),z(16),u16(v.w),u16(v.h),u32(0x480000),u32(0x480000),z(4),u16(1),z(32),u16(24),u16(0xffff),box('avcC',v.avcC),...colr);
 const extra=[];if(move){const r=runs(cts.map(x=>(x+shift)*DUR));extra.push(full('ctts',0,0,u32(r.length),table(r.flat())))}const keys=v.chunks.map((c,i)=>c.key?i+1:0).filter(Boolean);extra.push(full('stss',0,0,u32(keys.length),table(keys)));
 const T=[trak(1,v.w,v.h,0,TS,n*DUR,'vide','video',full('vmhd',0,1,z(8)),stbl(tr[0],avc1,[[n,DUR]],extra),shift*DUR)];
 if(a){const m=tr[1].d.length,es=[3,25,...u16(2),0,4,17,0x40,0x15,0,0,0,...u32(128000),...u32(96000),5,2,...a.asc,6,1,2],mp4a=box('mp4a',z(6),u16(1),z(8),u16(a.ch),u16(16),z(4),u32(a.rate*65536),full('esds',0,0,es));T.push(trak(2,0,0,1,a.rate,m*1024,'soun','sound',full('smhd',0,0,z(4)),stbl(tr[1],mp4a,[[m,1024]],[]),0))}
 const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),moov=h=>box('moov',full('mvhd',0,0,z(8),u32(1000),u32(ms),u32(65536),u16(256),z(10),matrix,z(24),u32(T.length+1)),...T.map(t=>t(h))),len=ftyp.length+moov(0).length+8;
 return new Blob([ftyp,moov(len),Uint8Array.from([...u32(at+8),...str('mdat')]),...data],{type:'video/mp4'})};
})();
