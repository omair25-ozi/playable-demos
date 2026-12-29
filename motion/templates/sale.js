/* SALE: product, badge, old and new price, moving band, call to action */
TEMPLATES.sale={name:'Product sale',seconds:8,palette:'Marigold',
 fields:[['brand','Shop name','Mitti & Co.'],['title','Headline','Winter Sale'],['off','Badge','40% OFF'],['old','Old price','₹1,250'],['price','New price','₹750'],['band','Moving band','Free delivery this week'],['call','Last line','Order today'],['photo','Product photo',null,'image']],
 draw(c,t,d,p){
  c.fillStyle=p.light;c.fillRect(0,0,W,H);
  /* two panels swing in */
  const a=go(t,0,.7,easeInOut);c.save();c.fillStyle=p.base;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,H*.55*a);c.lineTo(0,H*.66*a);c.closePath();c.fill();c.restore();
  /* rays turn slowly behind the product */
  const k=go(t,.75,.6,bounce),cx=W/2,cy=850;if(k>0){c.save();c.translate(cx,cy);c.rotate(t*.12);c.globalAlpha=.28*clamp(k);c.fillStyle='#fff';for(let i=0;i<16;i++){c.rotate(Math.PI/8);c.beginPath();c.moveTo(0,0);c.lineTo(-70*k,-640*k);c.lineTo(70*k,-640*k);c.closePath();c.fill()}c.restore();c.fillStyle='#fff';c.beginPath();c.arc(cx,cy,338*k,0,7);c.fill();c.fillStyle=p.pop;c.globalAlpha=.12;c.beginPath();c.arc(cx,cy,300*k,0,7);c.fill();c.globalAlpha=1}
  rise(c,d.brand,W/2,262,go(t,.3,.5),{size:fit(c,d.brand,900,54,600),color:p.ink});
  /* headline, letter by letter */
  const one=fit(c,d.title,960,/[\u0900-\u097f]/.test(d.title)?150:172),q0=one>=110?{size:one,lines:[d.title]}:block(c,d.title,960,118,2),z=q0.size;let letter=0;q0.lines.forEach((line,r)=>{setFont(c,z);const y=q0.lines.length>1?360+r*z*.98:440,L=[...new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(line)].map(s=>s.segment),tot=c.measureText(line).width;let x=W/2-tot/2,run='';L.forEach(g=>{const i=letter++;const before=c.measureText(run).width,w=c.measureText(run+g).width-before,q=go(t,.45+i*.045,.45,bounce);run+=g;if(q<=0||!g.trim())return;c.save();c.translate(x+before+w/2,y);c.scale(q,q);c.rotate((1-clamp(q))*-.4);text(c,g,0,0,{size:z,color:p.ink});c.restore()})});
  /* the product drops in and floats */
  const f=go(t,1.05,.65,bounce);if(f>0){c.save();c.translate(cx,cy+(1-f)*-900+Math.sin(t*1.7)*10);c.rotate(Math.sin(t*1.1)*.018);c.shadowColor='rgba(40,20,40,.28)';c.shadowBlur=44;c.shadowOffsetY=34;if(d.photo)contain(c,d.photo,-265,-265,530,530);else{c.scale(.9,.9);jar(c,p)};c.restore()}
  /* the badge is stamped on */
  const b=go(t,2.05,.3,easeInOut);if(b>0){c.save();c.translate(842,640);c.rotate(-.2+(1-b)*.6+Math.sin(t*2.2)*.02);const s=mix(2.4,1,b);c.scale(s,s);c.globalAlpha=b;c.fillStyle=p.pop;c.beginPath();for(let i=0;i<40;i++){const r=i%2?150:172,g=i/40*Math.PI*2;c.lineTo(Math.cos(g)*r,Math.sin(g)*r)}c.closePath();c.fill();const q=block(c,d.off,230,84,2);q.lines.forEach((l,i)=>text(c,l,0,(i-(q.lines.length-1)/2)*q.size*.98+q.size*.34,{size:q.size,color:'#fff'}));c.restore()}
  /* prices */
  const o=go(t,2.7,.5);rise(c,d.old,W/2,1284,o,{size:78,w:600,color:p.ink});if(t>3.1){setFont(c,78,600);const w=c.measureText(d.old).width+36;c.strokeStyle=p.pop;c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(W/2-w/2,1268);c.lineTo(W/2-w/2+w*go(t,3.1,.3),1246);c.stroke()}
  const n=go(t,3.4,.5,bounce);if(n>0){c.save();c.translate(W/2,1418);c.scale(n,n);const s=fit(c,d.price,900,190);text(c,d.price,0,s*.06+20,{size:s,color:p.pop});c.restore()}
  /* band */
  const m=go(t,4.1,.6,easeInOut);if(m>0){c.save();c.translate(0,1512);c.rotate(-.035);panel(c,-60,0,(W+140)*m,92,0,p.ink);c.beginPath();c.rect(-60,0,(W+140)*m,92);c.clip();setFont(c,48,600);const s=d.band+'   ●   ',w=c.measureText(s).width;c.fillStyle=p.light;c.textAlign='left';for(let q=-((t*110)%w)-60;q<W+140;q+=w)c.fillText(s,q,62);c.restore()}
  rise(c,d.call,W/2,1706,go(t,4.7,.5),{size:fit(c,d.call,900,74),color:p.ink})}};
/* the example product: a painted clay jar */
function jar(c,p){c.fillStyle='#B5552F';c.beginPath();c.moveTo(-92,-236);c.bezierCurveTo(-92,-196,-120,-176,-168,-130);c.bezierCurveTo(-246,-46,-224,150,-110,236);c.lineTo(110,236);c.bezierCurveTo(224,150,246,-46,168,-130);c.bezierCurveTo(120,-176,92,-196,92,-236);c.closePath();c.fill();c.shadowColor='transparent';c.save();c.clip();c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.ellipse(-120,10,56,230,.12,0,7);c.fill();c.fillStyle='#F3DFC0';c.fillRect(-260,-60,520,20);c.fillRect(-260,86,520,20);for(let i=-5;i<=5;i++){c.fillStyle=i%2?p.pop:'#F3DFC0';c.beginPath();c.moveTo(i*48,-26);c.lineTo(i*48+24,23);c.lineTo(i*48,72);c.lineTo(i*48-24,23);c.closePath();c.fill()}c.restore();c.fillStyle='#8E3F22';c.beginPath();c.roundRect(-116,-262,232,40,20);c.fill()}
