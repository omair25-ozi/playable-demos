/* Light meets water. One flat wave, one color. Every line is computed: Snell's law for the bend, equal angles for the reflection,
   wavelength / n in the water, crests joined at the surface, half a wave of delay for the reflected part (it comes off a denser material).
   drawWave(ctx, W, H, t, {deg, n, labels}) paints the picture for second t. Same input, same picture, any size. */
const WAVE_END=14;
const WC={air:'#F4F3EF',water:'#DCE5E8',ink:'#1D2930',mute:'#66747B',light:'#1C5DB8',mark:'#D4511B',line:'#9DB0B7'};
const wcl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wsm=k=>{k=wcl(k);return k*k*(3-2*k)},won=(t,a,d=.5)=>wsm((t-a)/d),wfade=(t,a,b,d=.35)=>won(t,a,d)*(1-won(t,b,d));
/* light runs, then slow motion, then a stop to measure, then on again */
const wspeed=t=>1-.7*won(t,6,.6)-.3*won(t,9.7,.4)+won(t,12.1,.5);
const WTAU=(()=>{const a=[0],h=1/240;for(let i=0;i<16*240;i++)a.push(a[i]+wspeed((i+.5)*h)*h);return a})();
const wtau=t=>{const q=wcl(t,0,15.9)*240,i=Math.floor(q);return WTAU[i]+(WTAU[i+1]-WTAU[i])*(q-i)};
function waveGeometry(W,H,deg,n){const port=H>W,u=port?W/1080:W/1920,a=deg*Math.PI/180,b=Math.asin(Math.sin(a)/n);
 return{port,u,a,b,n,ox:W/2,oy:port?H*.40:H*.44,lam:84*u,w:95*u,w2:95*u*Math.cos(b)/Math.cos(a),c:300*u,far:1500*u}}
function drawWave(x,W,H,t,o={}){const {deg=50,n=1.333,labels=true,layer=''}=o,g=waveGeometry(W,H,deg,n),{u,a,b,ox,oy,lam,w,w2,c,far,port}=g,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
 const L=Math.min(oy/ca,ox/sa)+w*Math.max(sa/ca,ca/sa)+20*u,F=q=>-L+c*(wtau(q)-wtau(.7)),f=t<.7?-L:F(t),rad=h=>h*Math.PI/180;
 const z=1+.42*wfade(t,6.1,11.9,1.1),m0=-Math.round((F(7.1)+w*sa/ca)/lam);
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;if(layer)x.clearRect(0,0,W,H);else{x.fillStyle=WC.air;x.fillRect(0,0,W,H)}x.save();x.translate(ox,oy);x.scale(z,z);
 const R=Math.hypot(W,H);if(!layer){x.fillStyle=WC.water;x.fillRect(-R,0,2*R,2*R)}
 const half=(up,fn)=>{x.save();x.beginPath();x.rect(-R,up?-R:0,2*R,R);x.clip();fn();x.restore()};
 /* pale strip, crests, centre ray. d = direction, e = along the crest, hw = half width */
 const strip=(d,e,hw,s0,s1,al)=>{if(s1<=s0)return;x.globalAlpha=al;x.fillStyle=WC.light;x.beginPath();[[s0,-hw],[s1,-hw],[s1,hw],[s0,hw]].forEach(([s,v],i)=>x[i?'lineTo':'moveTo'](s*d[0]+v*e[0],s*d[1]+v*e[1]));x.fill();x.globalAlpha=1};
 const seg=(d,e,s,v0,v1,col,lw,al)=>{if(v1<=v0)return;x.globalAlpha=al;x.strokeStyle=col;x.lineWidth=lw;x.lineCap='butt';x.beginPath();x.moveTo(s*d[0]+v0*e[0],s*d[1]+v0*e[1]);x.lineTo(s*d[0]+v1*e[0],s*d[1]+v1*e[1]);x.stroke();x.globalAlpha=1};
 const d1=[sa,ca],e1=[ca,-sa],d2=[sb,cb],e2=[cb,-sb],dr=[sa,-ca],er=[ca,sa],WEAK=.42;
 /* layer: 'incident', 'reflected' or 'refracted' paints that wave alone on a transparent ground */
 const on=k=>!layer||layer===k;half(true,()=>{if(on('incident'))strip(d1,e1,w,-far,f,.10);if(on('reflected'))strip(dr,er,w,-w*sa/ca,f-lam/2,.10*WEAK)});half(false,()=>{if(on('refracted'))strip(d2,e2,w2,-w2*sb/cb,f/n,.10)});
 const hot=won(t,6.3,.5)*(1-won(t,12.2,.6));
 for(let m=0;m>-60;m--){const s=f+m*lam;if(s<-far)break;const is=m===m0&&hot>0;
  const put=(d,e,q,v0,v1,al)=>{seg(d,e,q,v0,v1,WC.light,5*u,al*(is?1-hot:1));if(is)seg(d,e,q,v0,v1,WC.mark,(5+4*hot)*u,hot)};
  if(on('incident'))put(d1,e1,s,Math.max(-w,s*ca/sa),w,.9);if(on('refracted'))put(d2,e2,s/n,-w2,Math.min(w2,s/n*cb/sb),.9);const q=s-lam/2;if(on('reflected'))seg(dr,er,q,-w,Math.min(w,q*ca/sa),WC.light,5*u,.9*WEAK)}
 if(layer){x.restore();return}
 /* surface and normal */
 const sk=won(t,.1,.7);x.strokeStyle=WC.ink;x.lineWidth=3*u;x.beginPath();x.moveTo(-R*sk,0);x.lineTo(R*sk,0);x.stroke();
 const nk=won(t,3.9,.6)*(1-wfade(t,6.4,12.1,.5)),NL=300*u;if(nk>0){x.save();x.globalAlpha=nk*.9;x.strokeStyle=WC.mute;x.lineWidth=2.5*u;x.setLineDash([11*u,9*u]);x.beginPath();x.moveTo(0,-NL*nk);x.lineTo(0,NL*nk);x.stroke();x.restore()}
 const ray=(d,s0,s1,al)=>{if(s1-s0<4*u)return;x.save();x.globalAlpha=al;x.strokeStyle=x.fillStyle=WC.ink;x.lineWidth=3.5*u;const h=20*u,tip=s1;x.beginPath();x.moveTo(s0*d[0],s0*d[1]);x.lineTo((tip-h*.8)*d[0],(tip-h*.8)*d[1]);x.stroke();x.beginPath();x.moveTo(tip*d[0],tip*d[1]);for(const k of[1,-1])x.lineTo((tip-h)*d[0]+k*h*.42*d[1],(tip-h)*d[1]-k*h*.42*d[0]);x.fill();x.restore()};
 const dim=1-.75*wfade(t,6.3,12.2,.6);ray(d1,-far,Math.min(f,-1*u),dim);ray(d2,0,f/n,dim);ray(dr,0,f-lam/2,dim*.55);
 /* angles from the normal */
 const T=(s,X,Y,{size=34,al='center',c=WC.ink,k=1,w:wt=600}={})=>{if(!labels||k<=0)return;x.save();x.globalAlpha=k;x.fillStyle=c;x.font=`${wt} ${size*u}px Bahnschrift, "Segoe UI", system-ui, sans-serif`;x.textAlign=al;x.textBaseline='middle';x.fillText(s,X,Y);x.restore()};
 const ak=wfade(t,4.6,6.1,.6)+won(t,12.6,.6),AR=170*u;if(ak>0){x.save();x.globalAlpha=wcl(ak);x.strokeStyle=WC.ink;x.lineWidth=3*u;const up=-Math.PI/2,dn=Math.PI/2,sw=wcl(ak);
  x.beginPath();x.arc(0,0,AR,up-a*sw,up);x.stroke();x.beginPath();x.arc(0,0,AR,up,up+a*sw);x.stroke();x.beginPath();x.arc(0,0,AR,dn-b*sw,dn);x.stroke();
  for(const s of[-1,1]){const h=up+s*a/2;x.beginPath();x.moveTo(Math.cos(h)*(AR-11*u),Math.sin(h)*(AR-11*u));x.lineTo(Math.cos(h)*(AR+11*u),Math.sin(h)*(AR+11*u));x.stroke()}x.restore();
  const q=(h,s,r=AR+46*u)=>{const X=Math.cos(h)*r,Y=Math.sin(h)*r;if(labels){x.save();x.globalAlpha=wcl(ak)*.86;x.fillStyle=Y<0?WC.air:WC.water;x.beginPath();x.roundRect(X-40*u,Y-24*u,80*u,48*u,24*u);x.fill();x.restore()}T(s,X,Y,{k:wcl(ak)})};q(up-a/2,deg.toFixed(0)+'°');q(up+a/2,deg.toFixed(0)+'°');q(dn-b/2,(b*180/Math.PI).toFixed(1)+'°')}
 /* one wavelength, measured on both sides while the light stands still */
 const bk=wfade(t,10.15,12,.35);if(bk>0){const pick=(s0,step)=>s0-Math.floor(s0/step)*step,br=(d,e,v,s,len)=>{x.save();x.globalAlpha=bk;x.strokeStyle=WC.mark;x.lineWidth=4*u;const P=(q,k)=>[q*d[0]+(v+k)*e[0],q*d[1]+(v+k)*e[1]],l=(p,q)=>{x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke()};const mid=s+len/2,h=len/2*bk;l(P(mid-h,0),P(mid+h,0));l(P(mid-h,-11*u),P(mid-h,11*u));l(P(mid+h,-11*u),P(mid+h,11*u));x.restore();return P(mid,0)};
  const sA=f-Math.ceil((f+250*u)/lam)*lam,sB=(f-Math.floor((f-190*u*n)/lam)*lam)/n,pA=br(d1,e1,w+26*u,sA,lam),side=port?-1:1,pB=br(d2,e2,side*(w2+26*u),sB,lam/n);
  T('one wave',pA[0]+30*u,pA[1]-14*u,{al:'left',c:WC.mark,k:bk,size:30});T(`shorter: ÷ ${n.toFixed(2)}`,pB[0]+side*30*u,pB[1]+(port?16*u:0),{al:port?'right':'left',c:WC.mark,k:bk,size:30})}
 x.restore();
 if(labels){const mx=port?70*u:90*u,k=won(t,.5)*(1-wfade(t,6.1,11.9,.8));T('AIR',mx,oy-44*u,{al:'left',c:WC.mute,k,size:28});T(n>2?'DIAMOND':n>1.45?'GLASS':'WATER',mx,oy+46*u,{al:'left',c:WC.mute,k,size:28});
  const cap=(A,B,text)=>{const k=wfade(t,A,B);if(k>0)text.split('|').forEach((q,i)=>T(q,mx,(port?H*.79:H-196*u)+i*60*u,{k,size:port?43:42,al:'left'}))},mat=n>2?'diamond':n>1.45?'glass':'water';
  cap(.6,3.3,`One beam of light, one color,|reaches ${mat}.`);cap(3.7,6.2,`Some of it bounces off at the same angle.|The rest goes in and bends.`);cap(6.6,9.6,`Slow motion: the end of the crest|that arrives first slows down first.`);cap(10,11.9,`So the crest turns, and in ${mat}|the waves sit closer together.`);cap(12.4,99,`Same light, same color.|Only its speed and direction change.`)}
}
if(typeof module!=='undefined')module.exports={drawWave,waveGeometry,WAVE_END};
