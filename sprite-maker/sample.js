/* The public demo writes a small word on the exported sheet. */
window.mark=(c,s)=>{const x=c.getContext('2d');x.save();x.globalAlpha=.8;x.fillStyle='#ff2d6f';x.font=`700 ${Math.max(9,Math.round(c.height/9))}px Arial,sans-serif`;x.textBaseline='bottom';x.fillText('DEMO',2,c.height-1);x.restore()};
