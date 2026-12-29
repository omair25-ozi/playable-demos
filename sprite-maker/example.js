/* The example that is open at the start: a small rooster, drawn by these lines. idle 2 frames, walk 4, peck 4. */
function rooster(){const w=32,h=32,N=Sprite.num,C={body:N('#f6e4c0'),shade:N('#e3c390'),wing:N('#c98a3f'),wing2:N('#a9682c'),comb:N('#d8323c'),beak:N('#f2a01e'),leg:N('#e07b1a'),eye:N('#2a1b18'),tail:N('#2f6b57'),tail2:N('#57ab84'),line:N('#3a2226')};
 const draw=({bob=0,hx=0,hy=0,la=0,lb=0,ua=0,ub=0,wing=0,blink=0},ms)=>{const f=Sprite.frame(w,h,ms),p=f.px,put=(x,y,v)=>Sprite.dot(p,w,h,Math.round(x),Math.round(y),v),oval=(cx,cy,rx,ry,v)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)put(x,y,v)};
  for(const [x,u] of [[12+la,ua],[16+lb,ub]]){const top=[x-la*(x===12+la?1:0)-lb*(x===16+lb?1:0),23+bob];Sprite.line(p,w,h,Math.round(x===12+la?12:16),23+bob,Math.round(x),28-u,C.leg);for(let k=-1;k<=1;k++)put(x+k+.4,29-u,C.leg)}
  oval(6,12+bob,2.6,4.6,C.tail);oval(4.4,15+bob,2.2,3.4,C.tail);oval(8.4,10.6+bob,1.7,3.4,C.tail2);oval(5.6,11+bob,1,2.6,C.tail2);
  oval(13.5,18+bob,7.6,5.8,C.body);oval(13,21.4+bob,5.8,2.3,C.shade);
  Sprite.line(p,w,h,17,16+bob,Math.round(20+hx*.6),Math.round(12+hy*.75),C.body,5);oval(21+hx,10+hy,3.5,3.4,C.body);
  put(19+hx,6+hy,C.comb);put(20+hx,5+hy,C.comb);put(20+hx,6+hy,C.comb);put(21+hx,6+hy,C.comb);put(22+hx,5+hy,C.comb);put(22+hx,6+hy,C.comb);put(23+hx,6+hy,C.comb);
  put(25+hx,10+hy,C.beak);put(26+hx,10+hy,C.beak);put(25+hx,11+hy,C.beak);put(24+hx,13+hy,C.comb);put(24+hx,14+hy,C.comb);put(23+hx,13+hy,C.comb);
  put(22+hx,9+hy,blink?C.shade:C.eye);if(!blink)put(22+hx,10+hy,C.eye);
  oval(12,17+bob-wing,4.3,3.1,C.wing);oval(10.6,18+bob-wing,2.6,1.7,C.wing2);
  const q=p.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!q[y*w+x]&&((x&&q[y*w+x-1])||(x<w-1&&q[y*w+x+1])||(y&&q[y*w+x-w])||(y<h-1&&q[y*w+x+w])))p[y*w+x]=C.line;return f};
 return{name:'rooster',w,h,anims:[{name:'idle',frames:[draw({},420),draw({bob:1,hy:1,blink:1},180)]},{name:'walk',frames:[draw({la:-3,lb:3},110),draw({bob:-1,hx:1,ua:2,la:-1},110),draw({la:3,lb:-3},110),draw({bob:-1,hx:1,ub:2,lb:1},110)]},{name:'peck',frames:[draw({},300),draw({hx:2,hy:7,bob:1},90),draw({hx:2,hy:14,bob:2,wing:1},140),draw({hx:2,hy:7,bob:1},90)]}]}}
