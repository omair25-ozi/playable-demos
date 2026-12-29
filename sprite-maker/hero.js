/* A person made of simple solid shapes, seen from above at an angle, painted as pixels. From one description come all
   8 directions of walk, run and hammer. Every frame lands in the editor and can be changed by hand.
   look: {skin, hair, shirt, trousers, boots, apron, hat, beard, long, tool, build} (colours as '#rrggbb', '' = none) */
const Hero=(()=>{
 const DIRS=['down','down_right','right','up_right','up','up_left','left','down_left'];
 const START={skin:'#e8b48a',hair:'#6b3a1e',shirt:'#3f7fb5',trousers:'#5a4632',boots:'#33261d',apron:'#a8642c',hat:'',beard:true,long:false,tool:'#9aa7b2',build:1};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const pack=c=>(0xff000000|Math.round(c[2])<<16|Math.round(c[1])<<8|Math.round(c[0]))>>>0;
 /* three steps of one colour: shadow is cooler, light is warmer, as pixel painters do it */
 const steps=h=>{const c=rgb(h),k=(f,a)=>pack(c.map((v,i)=>Math.max(0,Math.min(255,v*f+a[i]))));return[k(.58,[4,2,16]),k(.8,[2,0,8]),k(1,[0,0,0]),k(1.1,[14,12,4])]};
 const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,f)=>a.map(v=>v*f);
 const rx=(p,a)=>[p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];
 /* the pose: x = her left, y = up, z = forward. Lengths in head-heights */
 function pose(act,t,look){const s=Math.sin(t*2*Math.PI),c=Math.cos(t*2*Math.PI),run=act==='run';let legL,legR,armL,armR,bob=0,lean=0,twist=0,hammer=null,elbow=run?1.5:.35;
  if(act==='hammer'){/* up slowly, down fast, a short rest on the anvil */const k=t<.5?t/.5:t<.67?1-(t-.5)/.17:0,e=k*k*(3-2*k);legL=.28;legR=-.3;armR=.75+e*2.05;armL=.55;bob=-.05*(1-e);lean=.34-.36*e;twist=.12-.3*e;hammer=e;elbow=.25+.75*e}
  else{const A=run?.95:.55;legL=s*A;legR=-s*A;armL=-s*(run?.95:.5);armR=s*(run?.95:.5);bob=run?.13*Math.abs(c)-.04:.05*Math.abs(c)-.02;lean=run?.3:.05;twist=s*(run?.16:.08)}
  return{legL,legR,armL,armR,bob,lean,twist,hammer,elbow,run,t,c,s}}
 /* solids: balls along a line, thick at one end and thin at the other */
 function solids(q,L){const B=[],W=L.build,hip=[0,1.02+q.bob,0],tilt=p=>{const v=rx(add(p,mul(hip,-1)),q.lean);return add(v,hip)},turn=p=>{const c=Math.cos(q.twist),s=Math.sin(q.twist);return[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]},up=p=>tilt(turn(p)),limb=(a,b,r,R,col,n=5,o=0)=>{for(let i=0;i<=n;i++){const f=i/n;B.push([add(mul(a,1-f),mul(b,f)),r+(R-r)*f,col,o])}},ball=(p,r,col,o=0)=>B.push([p,r,col,o]);
  for(const [side,ang] of [[1,q.legL],[-1,q.legR]]){const h=add(hip,[side*.2*W,-.02,0]),lift=q.hammer==null?Math.max(0,(side>0?1:-1)*q.c)*(q.run?1.25:.6):.12,knee=add(h,[side*.02,-.46*Math.cos(ang),.46*Math.sin(ang)]),back=ang-lift,foot=add(knee,[0,-.46*Math.cos(back),.46*Math.sin(back)]);limb(h,knee,.2*W,.165,L.trousers);limb(knee,foot,.165,.13,L.trousers,4);limb(add(foot,[0,.12,0]),foot,.155,.155,L.boots,2);ball(add(foot,[0,-.03,.13]),.135,L.boots)}
  limb(up([0,1.12+q.bob,0]),up([0,1.62+q.bob,0]),.31*W,.345*W,L.shirt,6);for(const s of[1,-1])ball(up([s*.27*W,1.72+q.bob,0]),.19*W,L.shirt);
  if(L.apron){for(let y=0;y<13;y++)for(const x of[-.19,-.1,0,.1,.19])ball(up([x*W,.84+y*.06+q.bob,.24*W+(y<6?.03:0)-x*x*.9]),.13,L.apron,.03)}
  for(const [side,ang] of [[1,q.armL],[-1,q.armR]]){const sh=up([side*.4*W,1.7+q.bob,0]),a=ang+q.lean*.4,el=add(sh,[side*.07,-.36*Math.cos(a),.36*Math.sin(a)]),b=a+q.elbow,hand=add(el,[-side*(q.hammer!=null?.12:.03),-.34*Math.cos(b),.34*Math.sin(b)]);limb(sh,el,.145*W,.13,L.shirt,4);limb(el,hand,.12,.1,L.skin,4);ball(hand,.125,L.skin);
   if(side<0&&L.tool&&q.hammer!=null){const d=b+1.15,ax=[0,-Math.cos(d),Math.sin(d)],end=add(hand,mul(ax,.62));limb(add(hand,mul(ax,-.12)),end,.055,.055,'#8a5a32',7,.02);const cr=[0,ax[2],-ax[1]];for(let i=-2;i<=2;i++)for(const x of[-.05,.05])ball(add(add(end,mul(cr,i*.085)),[x,0,0]),.115,L.tool,.03)}}
  const H=up([0,2.2+q.bob,.05]);ball(H,.41,L.skin);ball(add(H,[0,-.13,.1]),.31,L.skin);ball(add(H,[0,-.04,.43]),.075,L.skin,.02);for(const s of[1,-1])ball(add(H,[s*.41,-.04,0]),.09,L.skin);
  if(L.hair){for(const p of[[0,.12,-.2],[.15,.2,-.12],[-.15,.2,-.12],[0,.27,-.03],[.19,.06,-.24],[-.19,.06,-.24],[0,-.1,-.26]])ball(add(H,p),.3,L.hair);for(const x of[-.2,-.07,.07,.2])ball(add(H,[x,.33-Math.abs(x)*.25,.18]),.16,L.hair,.02);if(L.long)for(const p of[[.27,-.12,-.14],[-.27,-.12,-.14],[0,-.2,-.27],[.25,-.36,-.17],[-.25,-.36,-.17],[0,-.42,-.27],[.18,-.58,-.2],[-.18,-.58,-.2],[0,-.64,-.25]])ball(add(H,p),.24,L.hair,.01);if(L.beard)for(const p of[[0,-.31,.21],[.15,-.25,.18],[-.15,-.25,.18],[.27,-.14,.07],[-.27,-.14,.07],[0,-.42,.16]])ball(add(H,p),.175,L.hair,.03)}
  if(L.hat){for(let i=0;i<20;i++){const a=i/20*2*Math.PI;for(const r of[.42,.55])ball(add(H,[Math.sin(a)*r,.2,Math.cos(a)*r]),.075,L.hat,.05)}for(const y of[.27,.38,.47])ball(add(H,[0,y,-.02]),.36,L.hat,.04)}
  return{B,H}}
 function draw(look,dir,act,t,size=48,U=(size-3)/3.28,OY=size-1.4-.32*U){const L={...START,...look},q=pose(act,t,L),{B,H}=solids(q,L),px=new Uint32Array(size*size),depth=new Float32Array(size*size).fill(-1e9),who=new Int32Array(size*size).fill(-1),u=U,yaw=dir*Math.PI/4,cy=Math.cos(yaw),sy=Math.sin(yaw),tip=.5,ct=Math.cos(tip),st=Math.sin(tip),cam=p=>{const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;return[x,p[1]*ct-z*st,z*ct+p[1]*st]},ox=size/2,oy=OY,tone=new Map(),col=c=>{if(!tone.has(c))tone.set(c,steps(c));return tone.get(c)};let n=0;
  for(const [p,r,c,o] of B){const [x,y,z]=cam(p),X=ox+x*u,Y=oy-y*u,R=r*u,T=col(c);n++;for(let j=Math.floor(Y-R);j<=Y+R;j++)for(let i=Math.floor(X-R);i<=X+R;i++){const dx=(i+.5-X)/R,dy=(j+.5-Y)/R,d=dx*dx+dy*dy;if(d>1||i<0||j<0||i>=size||j>=size)continue;const h=Math.sqrt(1-d),D=z+h*r+o,k=j*size+i;if(D<=depth[k])continue;depth[k]=D;const l=-dx*.45-dy*.68+h*.58;px[k]=T[l<.02?0:l<.42?1:l<.93?2:3];who[k]=c==='#8a5a32'?90:[L.skin,L.hair,L.shirt,L.trousers,L.boots,L.apron,L.hat,L.tool].indexOf(c)}}
  /* eyes: only where the face looks at us */
  for(const s of[1,-1]){const e=add(H,[s*.19,.02,.33]),[x,y,z]=cam(e),i=Math.floor(ox+x*u),j=Math.floor(oy-y*u);for(let g=0;g<(size>40?2:1);g++){const k=(j+g)*size+i;if(i>=0&&i<size&&j+g<size&&who[k]===0&&z>=depth[k]-.13)px[k]=pack([38,24,28])}}
  /* a dark line around the figure, and a soft one where one part stands in front of another */
  const q0=px.slice(),dark=pack([34,24,34]);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=y*size+x,N=[x?k-1:-1,x<size-1?k+1:-1,y?k-size:-1,y<size-1?k+size:-1];if(!q0[k]){if(N.some(m=>m>=0&&q0[m]))px[k]=dark}else if(N.some(m=>m>=0&&q0[m]&&depth[m]-depth[k]>.3&&who[m]!==who[k])){const c=q0[k];px[k]=pack([(c&255)*.62,(c>>>8&255)*.6,(c>>>16&255)*.7])}}
  return px}
 const ACTS={walk:[8,100],run:[8,70],hammer:[8,0]},HAMMER=[110,90,90,100,45,45,130,130];
 const project=(look,size=48,name='hero')=>({name,w:size,h:size,anims:Object.keys(ACTS).flatMap(a=>DIRS.map((d,i)=>({name:a+'_'+d,frames:Array.from({length:ACTS[a][0]},(_,f)=>({px:draw(look,i,a,f/ACTS[a][0],size),ms:ACTS[a][1]||HAMMER[f]}))})))});
 return{DIRS,START,ACTS,draw,project}})();
if(typeof module!=='undefined')module.exports=Hero;
