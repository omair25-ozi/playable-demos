const HEAD=['Happy Makar Sankranti','Happy Uttarayan','Happy Kite Day'];
const D=Object.assign({to:'',fam:'Omair',from:'With love from',h:0,line:'may you always have a little more thread than you need'},window.DETAILS||{});
let sky,far,near,now=0;const taps=[],PAL=[['#e2405f','#f7b733'],['#1f9e8f','#f6e3b0'],['#6a4bb5','#ff9d76'],['#f08a24','#fff0c9'],['#2f6fd0','#ffd35c'],['#d8447e','#8fe0d2']];
function person2(x,X,Y,s,kind){x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(-40,0);x.lineTo(-30,-60);x.lineTo(-56,-66);x.bezierCurveTo(-44,-130,-40,-176,-24,-196);x.lineTo(24,-196);x.bezierCurveTo(40,-176,44,-130,56,-66);x.lineTo(30,-60);x.lineTo(40,0);x.lineTo(14,0);x.lineTo(4,-58);x.lineTo(-4,-58);x.lineTo(-14,0);x.closePath();x.fill();x.fillRect(-10,-214,20,22);x.beginPath();x.ellipse(0,-238,30,34,0,0,7);x.fill();
 if(kind=='girl'){x.beginPath();x.ellipse(-4,-246,34,32,0,0,7);x.fill();x.lineCap='round';x.lineWidth=15;x.strokeStyle=x.fillStyle;x.beginPath();x.moveTo(-26,-246);x.quadraticCurveTo(-58,-224,-46,-176);x.stroke()}
 if(kind=='cap'){x.beginPath();x.arc(0,-246,34,Math.PI,0);x.fill();x.fillRect(-4,-252,46,9)}x.restore()}
function arm(X1,Y1,X2,Y2,w){g.lineWidth=w;g.lineCap='round';g.lineJoin='round';const mx=(X1+X2)/2+14,my=(Y1+Y2)/2+22;g.beginPath();g.moveTo(X1,Y1);g.lineTo(mx,my);g.lineTo(X2,Y2);g.stroke()}
function kite(X,Y,r,a,p,al=1,bend=0){g.save();g.translate(X,Y);g.rotate(a);g.scale(r/100,r/100);g.globalAlpha*=al;const q=(x1,y1,x2,y2,x3,y3,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x3,y3);g.fill()};
 q(0,-112,0,0,-100,-6,p[0]);q(0,-112,0,0,100,-6,p[1]);q(0,104,0,0,-100,-6,p[1]);q(0,104,0,0,100,-6,p[0]);
 g.fillStyle=p[0];g.beginPath();g.moveTo(0,96);g.lineTo(-25,140);g.lineTo(25,140);g.fill();
 if(r>60){g.fillStyle='rgba(255,250,235,.9)';g.beginPath();g.arc(0,-18,30,0,7);g.fill();g.fillStyle=p[0];for(let i=0;i<8;i++){g.save();g.translate(0,-18);g.rotate(i*Math.PI/4);g.beginPath();g.ellipse(0,-17,5.5,11,0,0,7);g.fill();g.restore()}g.fillStyle=p[1];g.beginPath();g.arc(0,-18,6.5,0,7);g.fill()}
 g.strokeStyle='rgba(70,40,24,.75)';g.lineWidth=r>60?2.6:4;g.beginPath();g.moveTo(0,-112);g.lineTo(0,104);g.moveTo(-100,-6);g.quadraticCurveTo(0,-92-bend,100,-6);g.stroke();g.restore()}
function build(){sky=mk(W,H,x=>{const q=x.createLinearGradient(0,0,0,1500);['#1f7f9c','#4fb3b5','#a8d8bd','#fbe3a6','#ffc58a'].forEach((c,i)=>q.addColorStop([0,.3,.55,.78,1][i],c));x.fillStyle=q;x.fillRect(0,0,W,H);
  x.lineWidth=2;for(let i=-3;i<12;i++)for(let j=-1;j<14;j++){const X=i*170+(j%2)*85,Y=j*130;x.fillStyle=`rgba(255,${200+Math.floor(rnd(i*7+j)*55)},${170+Math.floor(rnd(i+j*5)*80)},${.03+rnd(i*3+j*11)*.1})`;x.beginPath();x.moveTo(X,Y-130);x.lineTo(X+85,Y);x.lineTo(X,Y+130);x.lineTo(X-85,Y);x.fill()}
  const s=x.createRadialGradient(790,1010,20,790,1010,560);s.addColorStop(0,'rgba(255,252,226,1)');s.addColorStop(.2,'rgba(255,248,205,.95)');s.addColorStop(.23,'rgba(255,236,170,.5)');s.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=s;x.fillRect(0,0,W,1700)});
 far=mk(W,800,x=>{for(let L=0;L<3;L++){const c=['#e2a06e','#b8684f','#7b3b45'][L];let X=-30,i=L*40+7;while(X<W+30){const w=80+rnd(i+3)*120,h=[430,300,170][L]+rnd(i+7)*150;x.fillStyle=c;x.fillRect(X,800-h,w+2,h);x.fillRect(X-4,800-h-8,w+10,12);if(rnd(i+1)>.7)dome(x,X+w/2,800-h+6,w*.34,c);else if(rnd(i+1)>.4){x.beginPath();x.roundRect(X+w*.15,800-h-44,w*.34,40,8);x.fill()}
   for(let a=0;a<Math.floor(w/34);a++)for(let b=0;b<Math.floor(h/56);b++)if(rnd(i*31+a*7+b*13)>.5){x.fillStyle=L==2?'rgba(255,214,150,.35)':'rgba(120,50,50,.28)';x.beginPath();x.roundRect(X+14+a*34,800-h+22+b*56,14,24,[7,7,0,0]);x.fill()}X+=w;i++}}});
 near=mk(W,620,x=>{x.fillStyle='#331425';x.fillRect(0,120,W,500);x.fillStyle='#4a1f33';x.fillRect(0,104,W,22);for(let i=0;i<9;i++){x.save();x.translate(60+i*120,200);x.fillStyle='rgba(255,190,120,.2)';x.beginPath();star(x,0,0,38);x.fill();x.fillStyle='#331425';x.beginPath();star(x,0,0,17);x.fill();x.restore()}})}
const flock=[...Array(16)].map((_,i)=>[90+(i%4)*300+(rnd(i+2)-.5)*190,140+Math.floor(i/4)*200+(rnd(i+8)-.5)*130,16+rnd(i+4)*22,i%6]);
function path(t){const u=ez(pr(t,.15,3.1));const x=mix(520,540,u)+Math.sin(u*Math.PI*2.1)*250*(1-u*.35),y=mix(1372,430,u)-Math.sin(u*Math.PI)*60,r=mix(66,246,Math.pow(u,1.7));return [x,y,r,u]}
function thread(X1,Y1,X2,Y2,s,al=.95){g.strokeStyle=`rgba(255,252,240,${al})`;g.lineWidth=3;g.shadowColor='rgba(60,20,20,.6)';g.shadowBlur=4;g.beginPath();g.moveTo(X1,Y1);g.quadraticCurveTo((X1+X2)/2+s,(Y1+Y2)/2+Math.abs(s)*.9,X2,Y2);g.stroke();g.shadowBlur=0}
function draw(t){now=t;g.drawImage(sky,0,0);const op=pr(t,.6,3);
 flock.forEach(([x,y,r,p],i)=>{const X=x+Math.sin(t*(.4+rnd(i)*.4)+i)*36,Y=y+Math.cos(t*(.5+rnd(i+3)*.4)+i*2)*24;kite(X,Y,r,Math.sin(t*.8+i)*.35,PAL[p],.75*(1-.45*op))});
 g.drawImage(far,0,760);
 const [X,Y,r,u]=path(t),sway=u>=1?Math.sin((t-3.1)*1.1)*.05:0,tilt=t<.15?.12:Math.cos(u*Math.PI*2.1)*.55*(1-u)+sway,by=u>=1?Math.sin((t-3.1)*1.4)*10:0;
 const hand=[372,1216-10*Math.sin(t*2.2)*op];
 for(const [T,x,y,p] of taps){const k=ez(pr(t,T,T+1.8)),a=t-T;const kx=mix(740,x,k)+Math.sin(k*6)*90*(1-k)+Math.sin(a*1.3+p)*12,ky=mix(1230,y,k)+Math.cos(a*1.6+p)*9;thread(712,1238,kx,ky+20,40,.5);kite(kx,ky,mix(24,54,k),Math.sin(a*1.4+p)*.28,PAL[p])}
 if(t<.15)thread(hand[0],hand[1],X,Y,20,.8);else thread(hand[0],hand[1],X+Math.sin(tilt)*-20,Y+by+r*.2,mix(20,-90,u));
 kite(X,Y+by,r,tilt,PAL[0],1,8*Math.sin(t*2.4));
 // three on the roof
 g.fillStyle=g.strokeStyle='#331425';person2(g,320,1452,.82,'girl');arm(342,1306,hand[0],hand[1]+2,17);person2(g,196,1452,1.12,'cap');arm(226,1258,300,1196,22);person2(g,690,1452,.9,'');arm(716,1294,712,1240,19);for(const [x,y,c] of [[178,1330,'#f7b733'],[214,1352,'#8fe0d2'],[196,1374,'#ff8fa0'],[226,1300,'#ff8fa0'],[168,1290,'#8fe0d2'],[308,1372,'#ff8fa0'],[332,1384,'#f7b733'],[318,1340,'#8fe0d2'],[678,1372,'#8fe0d2'],[704,1388,'#ff8fa0'],[690,1346,'#f7b733']]){g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.cos(i*1.257)*5.6,y+Math.sin(i*1.257)*5.6,4,0,7);g.fill()}g.fillStyle='#331425';g.beginPath();g.arc(x,y,2.6,0,7);g.fill()}
 const w0=3.2,ls=lines(D.to,D.line,'italic 600 50px Cormorant',820);
 const k=ez(pr(t,w0,w0+1.4));if(k>0){g.save();g.beginPath();g.rect(0,780,40+1000*k,220);g.clip();let f=118;g.font=f+'px GreatVibes';const w=g.measureText(HEAD[D.h]||HEAD[0]).width;if(w>980)g.font=(f=f*980/w)+'px GreatVibes';g.textAlign='center';g.lineJoin='round';g.strokeStyle='rgba(255,246,218,.85)';g.lineWidth=12;g.shadowColor='rgba(255,240,200,.9)';g.shadowBlur=24;g.strokeText(HEAD[D.h]||HEAD[0],540,918);g.shadowBlur=0;g.fillStyle='#8c1c3c';g.fillText(HEAD[D.h]||HEAD[0],540,918);g.restore()}
 ls.forEach((s,i)=>{const kk=ez(pr(t,w0+1.5+i*.35,w0+2.4+i*.35));if(!kk)return;g.save();g.globalAlpha=kk;g.font=fontFor(s,'italic 600 50px Cormorant');g.textAlign='center';g.direction=script(s)=='ar'?'rtl':'ltr';g.lineJoin='round';g.lineWidth=9;g.strokeStyle='rgba(255,246,218,.8)';g.strokeText(s,540,1008+i*60);g.fillStyle='#4a1626';g.fillText(s,540,1008+i*60);g.restore()});
 g.drawImage(near,0,1346);plate(t,w0+3)}
function onTap(x,y){taps.push([now,x,Math.min(y,1150),taps.length%5+1]);if(taps.length>9)taps.shift()}
P.plate='rgba(51,20,37,.95)';begin(build,draw,.1);
