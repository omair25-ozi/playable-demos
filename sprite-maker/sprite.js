/* The data and all plain work on it: no page needed, so it can be tested alone.
   A project: {name, w, h, anims:[{name, frames:[{px:Uint32Array, ms}]}]}. A pixel is 0xAABBGGRR, 0 = empty. */
const Sprite={
 frame:(w,h,ms=120)=>({px:new Uint32Array(w*h),ms}),
 make:(w=32,h=w,name='hero')=>({name,w,h,anims:[{name:'idle',frames:[Sprite.frame(w,h)]}]}),
 copy:p=>({...p,anims:p.anims.map(a=>({...a,frames:a.frames.map(f=>({px:f.px.slice(),ms:f.ms}))}))}),
 hex:v=>'#'+[v&255,v>>>8&255,v>>>16&255].map(n=>n.toString(16).padStart(2,'0')).join(''),
 num:h=>(0xff000000|parseInt(h.slice(5,7),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0,
 dot(px,w,h,x,y,v,size=1,mirror=false){const o=size-1>>1;for(let j=0;j<size;j++)for(let i=0;i<size;i++){const X=x-o+i,Y=y-o+j;if(X>=0&&Y>=0&&X<w&&Y<h){px[Y*w+X]=v;if(mirror)px[Y*w+w-1-X]=v}}},
 line(px,w,h,a,b,c,d,v,size=1,mirror=false){const dx=Math.abs(c-a),dy=-Math.abs(d-b),sx=a<c?1:-1,sy=b<d?1:-1;let e=dx+dy;for(;;){Sprite.dot(px,w,h,a,b,v,size,mirror);if(a===c&&b===d)break;const q=2*e;if(q>=dy){e+=dy;a+=sx}if(q<=dx){e+=dx;b+=sy}}},
 rect(px,w,h,a,b,c,d,v,size=1,mirror=false){Sprite.line(px,w,h,a,b,c,b,v,size,mirror);Sprite.line(px,w,h,c,b,c,d,v,size,mirror);Sprite.line(px,w,h,c,d,a,d,v,size,mirror);Sprite.line(px,w,h,a,d,a,b,v,size,mirror)},
 fill(px,w,h,x,y,v){const from=px[y*w+x];if(from===v)return;const S=[y*w+x];while(S.length){const i=S.pop();if(px[i]!==from)continue;px[i]=v;const X=i%w;if(X)S.push(i-1);if(X<w-1)S.push(i+1);if(i>=w)S.push(i-w);if(i<w*(h-1))S.push(i+w)}},
 shift(px,w,h,dx,dy){const o=new Uint32Array(px.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h)o[Y*w+X]=px[y*w+x]}return o},
 flip(px,w,h){const o=new Uint32Array(px.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+w-1-x]=px[y*w+x];return o},
 /* another frame size: the picture stays on its feet, in the middle */
 resize(p,n){const q={...p,w:n,h:n,anims:p.anims.map(a=>({...a,frames:a.frames.map(f=>{const o=new Uint32Array(n*n),dx=Math.floor((n-p.w)/2),dy=n-p.h;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<n&&Y<n)o[Y*n+X]=f.px[y*p.w+x]}return{px:o,ms:f.ms}})}))};return q},
 move(list,from,to){const o=list.slice(),[f]=o.splice(from,1);o.splice(to>from?to-1:to,0,f);return o},
 /* one row per animation */
 layout(p,gap=0){const cols=Math.max(...p.anims.map(a=>a.frames.length)),W=cols*p.w+(cols-1)*gap,H=p.anims.length*p.h+(p.anims.length-1)*gap,cells=[];p.anims.forEach((a,r)=>a.frames.forEach((f,c)=>cells.push({a:r,f:c,x:c*(p.w+gap),y:r*(p.h+gap)})));return{W,H,cols,cells}},
 sheet(p,gap=0,scale=1){const L=Sprite.layout(p,gap),W=L.W*scale,H=L.H*scale,o=new Uint32Array(W*H);for(const c of L.cells){const px=p.anims[c.a].frames[c.f].px;for(let y=0;y<p.h*scale;y++)for(let x=0;x<p.w*scale;x++)o[(c.y*scale+y)*W+c.x*scale+x]=px[Math.floor(y/scale)*p.w+Math.floor(x/scale)]}return{W,H,px:o,L}},
 file:s=>String(s).trim().replace(/[^\w-]+/g,'_')||'sprite',
 /* Godot 4: seconds of a frame = duration / speed. With speed 10, 120 ms are written as 1.2 */
 tres(p,gap=0,scale=1,dir='res://'){const L=Sprite.layout(p,gap),d=dir.endsWith('/')?dir:dir+'/',id=c=>`frame_${c.a}_${c.f}`,q=s=>String(s).replace(/["\\]/g,'');
  return `[gd_resource type="SpriteFrames" load_steps=${L.cells.length+2} format=3]\n\n[ext_resource type="Texture2D" path="${q(d)}${Sprite.file(p.name)}.png" id="1_sheet"]\n\n`+L.cells.map(c=>`[sub_resource type="AtlasTexture" id="${id(c)}"]\natlas = ExtResource("1_sheet")\nregion = Rect2(${c.x*scale}, ${c.y*scale}, ${p.w*scale}, ${p.h*scale})\n`).join('\n')+`\n[resource]\nanimations = [`+p.anims.map((a,r)=>`{\n"frames": [`+a.frames.map((f,i)=>`{\n"duration": ${+(f.ms/100).toFixed(3)}${Number.isInteger(+(f.ms/100).toFixed(3))?'.0':''},\n"texture": SubResource("${id({a:r,f:i})}")\n}`).join(', ')+`],\n"loop": true,\n"name": &"${q(a.name)}",\n"speed": 10.0\n}`).join(', ')+']\n'},
 json(p,gap=0,scale=1){const L=Sprite.layout(p,gap);return JSON.stringify({image:Sprite.file(p.name)+'.png',frame:[p.w*scale,p.h*scale],animations:Object.fromEntries(p.anims.map((a,r)=>[a.name,L.cells.filter(c=>c.a===r).map(c=>({x:c.x*scale,y:c.y*scale,ms:a.frames[c.f].ms}))]))},null,1)},
 pack:p=>JSON.stringify({sprite:1,name:p.name,w:p.w,h:p.h,anims:p.anims.map(a=>({name:a.name,frames:a.frames.map(f=>{const runs=[];let n=0;for(let i=0;i<f.px.length;i++){n++;if(f.px[i]!==f.px[i+1]){runs.push(n,f.px[i].toString(36));n=0}}return{ms:f.ms,runs}})}))}),
 unpack(s){const d=JSON.parse(s);if(!d.sprite||!(d.w>0&&d.w<=256&&d.h>0&&d.h<=256)||!Array.isArray(d.anims)||!d.anims.length)throw Error('not a sprite project');return{name:String(d.name).slice(0,30),w:d.w,h:d.h,anims:d.anims.map(a=>({name:String(a.name).slice(0,30),frames:a.frames.map(f=>{const px=new Uint32Array(d.w*d.h);let i=0;for(let k=0;k<f.runs.length;k+=2){px.fill(parseInt(f.runs[k+1],36)>>>0,i,i+f.runs[k]);i+=f.runs[k]}return{px,ms:Math.max(10,Math.min(5000,+f.ms||120))}})}))}}
};
if(typeof module!=='undefined')module.exports=Sprite;
