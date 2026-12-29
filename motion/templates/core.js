/* Small drawing helpers shared by all templates. Every template is a file with fields + draw(ctx, t, data). */
const W=1080,H=1920,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const easeOut=k=>1-Math.pow(1-clamp(k),3),easeInOut=k=>{k=clamp(k);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2},bounce=k=>{k=clamp(k);const c=1.6;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
/* progress 0..1 of a move that starts at second a and takes d seconds */
const go=(t,a,d=.5,e=easeOut)=>e((t-a)/d);
const TEMPLATES={};
const PALETTES={Marigold:{base:'#FFB81C',ink:'#2A1636',pop:'#E8305F',light:'#FFF6DF'},Lagoon:{base:'#0F5C6E',ink:'#06262F',pop:'#FF7A45',light:'#E9F6F1'},Berry:{base:'#7A1F4B',ink:'#2B0A1C',pop:'#FFB648',light:'#FFEDEA'},Leaf:{base:'#2F7D4F',ink:'#0F2A1C',pop:'#FFCB3D',light:'#F1F8E8'}};
const FONT='"Fredoka","Nirmala UI","Noto Sans Devanagari",sans-serif';
function setFont(c,size,w=700){c.font=`${w} ${size}px ${FONT}`}
/* the largest size at which the text fits the width */
function fit(c,s,max,size,w=700){setFont(c,size,w);const m=c.measureText(s).width;return m>max?Math.floor(size*max/m):size}
function wrap(c,s,max){const out=[];let l='';for(const w of String(s).split(/\s+/)){const q=l?l+' '+w:w;if(l&&c.measureText(q.replace(/\*/g,'')).width>max){out.push(l);l=w}else l=q}if(l)out.push(l);return out}
/* wrap and shrink until the lines fit the box (tall = the most height they may use) */
function block(c,s,max,size,maxLines,w=700,tall=9999){for(;;){setFont(c,size,w);const L=wrap(c,s,max);if((L.length<=maxLines&&L.length*size*1.14<=tall&&L.every(l=>c.measureText(l.replace(/\*/g,'')).width<=max))||size<34)return{size,lines:L};size-=4}}
function text(c,s,x,y,o={}){c.save();setFont(c,o.size||60,o.w||700);c.textAlign=o.align||'center';c.fillStyle=o.color||'#fff';c.globalAlpha*=o.alpha??1;c.fillText(s,x,y);c.restore()}
/* a line that rises out of its own baseline */
function rise(c,s,x,y,k,o={}){if(k<=0)return;const z=o.size||60;c.save();c.beginPath();c.rect(0,y-z*1.12,W,z*1.5);c.clip();text(c,s,x,y+(1-easeOut(k))*z*1.35,o);c.restore()}
function panel(c,x,y,w,h,r,color){if(w<=0||h<=0)return;c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill()}
/* a picture that fills a box and never gets squeezed */
function cover(c,im,x,y,w,h,zoom=1,px=.5,py=.5){const iw=im.width,ih=im.height,s=Math.max(w/iw,h/ih)*zoom,dw=iw*s,dh=ih*s;c.drawImage(im,x-(dw-w)*px,y-(dh-h)*py,dw,dh)}
function contain(c,im,x,y,w,h){const s=Math.min(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
