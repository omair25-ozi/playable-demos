// marks today and counts down to iftar, on the clock of the city
(function(){var m=document.querySelector('main'),o=+m.dataset.o,b=document.getElementById('today'),rows=[].slice.call(document.querySelectorAll('tbody tr'));
function mins(s,pm){var p=s.split(':'),h=p[0]%12+(pm?12:0);return h*60+ +p[1]}
function show(){var now=new Date(Date.now()+o*36e5),d=now.toISOString().slice(0,10),n=now.getUTCHours()*60+now.getUTCMinutes(),first=rows[0].dataset.d;
 var left=Math.round((Date.parse(first)-Date.parse(d))/864e5);rows.forEach(function(r){r.className=r.dataset.d==d?'now':''});
 if(left>0){b.hidden=false;b.textContent=(m.dataset.r||'Ramadan')+(left==1?' is expected tomorrow.':' is expected in '+left+' days.');return}
 var R=m.dataset.r||'Ramadan',S=m.dataset.s||'Suhoor';var r=rows.filter(function(r){return r.dataset.d==d})[0];if(!r){b.hidden=true;return}
 var c=r.children,iftar=mins(c[6].textContent,true),wait=iftar-n;b.hidden=false;
 b.textContent='Today is '+R+' '+c[0].textContent.replace('*','')+' (please check with your mosque). '+S+' until '+c[2].textContent+' am, iftar at '+c[6].textContent+' pm'+(wait>0?', in '+(wait>59?Math.floor(wait/60)+' h ':'')+wait%60+' min.':'.');
 var w=document.getElementById('wa');if(w)w.href='https://wa.me/?text='+encodeURIComponent(R+' '+c[0].textContent.replace('*','')+', '+w.dataset.c+': '+S.toLowerCase()+' ends '+c[2].textContent+' am, iftar '+c[6].textContent+' pm.\nPlease check with your mosque. The whole month: '+w.dataset.u)}
show();setInterval(show,30000)})();
