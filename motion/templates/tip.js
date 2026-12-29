/* TIP, QUOTE OR ANNOUNCEMENT: large type, one word marked. Put stars around the word: Save *before* you spend */
TEMPLATES.tip={name:'Tip or quote',seconds:7,palette:'Lagoon',
 fields:[['tag','Small label','Money tip 3'],['words','Text (*mark* a word)','Save *before* you spend, not after','long'],['from','Name or page','@smallshopdiary']],
 draw(c,t,d,p){
  c.fillStyle=p.base;c.fillRect(0,0,W,H);
  /* one large round shape breathes, a second one crosses */
  c.save();c.globalAlpha=.16;c.fillStyle='#fff';const g=go(t,0,1.1);c.beginPath();c.arc(930+Math.sin(t*.5)*40,300+t*16,430*g,0,7);c.fill();c.globalAlpha=1;c.fillStyle=p.pop;c.beginPath();c.arc(985-Math.sin(t*.6)*26,1790-t*9,330*go(t,.15,1,bounce),0,7);c.fill();c.restore();
  const k=go(t,.4,.45,bounce);if(k>0){const z=fit(c,d.tag,760,52,600);setFont(c,z,600);const w=c.measureText(d.tag).width+76;c.save();c.translate(100+w/2,350);c.scale(k,k);panel(c,-w/2,-50,w,100,50,p.light);text(c,d.tag,0,z*.34,{size:z,w:600,color:p.ink});c.restore()}
  const q=block(c,d.words,880,168,8,700,930),lh=q.size*1.14,y0=930-(q.lines.length-1)*lh/2+q.size*.3;let n=0,mark=false;
  q.lines.forEach((l,i)=>{let x=100;const y=y0+i*lh;setFont(c,q.size);const sp=c.measureText(' ').width;for(const raw of l.split(' ')){const s0=raw.startsWith('*')||mark,w0=raw.replace(/\*/g,''),e0=/\*[^\w\u0900-\u097f\u0600-\u06ff]*$/.test(raw);if(raw.startsWith('*'))mark=true;const w=c.measureText(w0).width,a=.75+n*.13;if(s0){const m=go(t,a+.35,.4,easeInOut);c.save();c.translate(x-14,y-q.size*.80);c.rotate(-.012);panel(c,0,0,(w+28)*m,q.size*1.04,16,p.pop);c.restore()}rise1(c,w0,x,y,go(t,a,.5),q.size,s0&&t>a+.5?p.ink:p.light);x+=w+sp;n++;if(e0)mark=false}});
  const e=1+n*.13;c.fillStyle=p.light;c.fillRect(100,1500,220*go(t,e,.5,easeInOut),8);rise(c,d.from,100,1600,go(t,e+.2,.5),{size:fit(c,d.from,860,58,600),w:600,color:p.light,align:'left'})}};
function rise1(c,s,x,y,k,z,color){if(k<=0)return;c.save();c.beginPath();c.rect(x-8,y-z*1.1,c.measureText(s).width+20,z*1.48);c.clip();text(c,s,x,y+(1-k)*z*1.3,{size:z,color,align:'left'});c.restore()}
