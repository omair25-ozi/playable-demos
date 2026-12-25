/* Prayer times from the position of the sun. Own code, standard astronomy formulas. Works in the browser and in node. */
(function(root){
const D2R=Math.PI/180,sin=d=>Math.sin(d*D2R),cos=d=>Math.cos(d*D2R),tan=d=>Math.tan(d*D2R),fix=(a,b)=>{a%=b;return a<0?a+b:a};
const METHODS={ // fajr angle, isha angle or minutes after maghrib
 Karachi:{f:18,i:18,n:'University of Islamic Sciences, Karachi (18°/18°)'},MWL:{f:18,i:17,n:'Muslim World League (18°/17°)'},ISNA:{f:15,i:15,n:'ISNA, North America (15°/15°)'},
 Makkah:{f:18.5,im:120,n:'Umm al-Qura, Makkah (18.5°, Isha 120 min after Maghrib in Ramadan)'},Egypt:{f:19.5,i:17.5,n:'Egyptian Authority (19.5°/17.5°)'},Singapore:{f:20,i:18,n:'MUIS, Singapore (20°/18°)'},France12:{f:12,i:12,n:'UOIF, France (12°/12°)'},Turkey:{f:18,i:17,n:'Diyanet angles (18°/17°)'},Kuwait:{f:18,i:17.5,n:'Kuwait (18°/17.5°)'},Qatar:{f:18,im:90,n:'Qatar (18°, Isha 90 min after Maghrib)'},Dubai:{f:18.2,i:18.2,a:{dhuhr:3,maghrib:3},n:'Dubai (18.2°/18.2°, sunset +3 min)'},Gulf:{f:19.5,im:90,n:'Gulf (19.5°, Isha 90 min after Maghrib)'},Morocco:{f:19,i:17,a:{dhuhr:5,maghrib:5},n:'Morocco (19°/17°, sunset +5 min)'},Eighteen:{f:18,i:18,n:'18° for Fajr and Isha'}};
function jd(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sun(j){const D=j-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.020*sin(2*g),360),e=23.439-.00000036*D,RA=Math.atan2(cos(e)*sin(L),cos(L))/D2R/15;let eq=q/15-fix(RA,24);if(eq>12)eq-=24;if(eq<-12)eq+=24;return {dec:Math.asin(sin(e)*sin(L))/D2R,eq}}
// clock rules changed in 2026 (IANA releases 2026b to 2026e); many phones and computers do not know them yet
const FIXED={'America/Vancouver':-7,'America/Edmonton':-6,'America/Yellowknife':-6,'America/Inuvik':-6,'America/Winnipeg':-5,'Africa/Casablanca':0};
function offset(tz,y,m,d){if(tz in FIXED&&(y>2026||y==2026&&m>=11))return FIXED[tz];if(typeof tz=='number')return tz;const t=Date.UTC(y,m-1,d,12),p=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(new Date(t)).reduce((o,x)=>(o[x.type]=+x.value,o),{});return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t)/36e5}
function day(o,y,m,d){let M=METHODS[o.method]||o.method;if(o.method=='Makkah'&&y==2027&&!(m==2&&d>=8||m==3&&d<=9))M={...M,im:90};const lat=o.lat,off=offset(o.tz,y,m,d),J=jd(y,m,d)-o.lng/360;
 const noon=t=>fix(12-sun(J+t).eq,24),at=(ang,t,s)=>{const q=sun(J+t),x=(-sin(ang)-sin(q.dec)*sin(lat))/(cos(q.dec)*cos(lat));return Math.abs(x)>1?NaN:noon(t)+s*Math.acos(x)/D2R/15};
 const asr=(k,t)=>{const q=sun(J+t),a=-Math.atan(1/(k+tan(Math.abs(lat-q.dec))))/D2R;return at(a,t,1)};
 let r={fajr:5,sunrise:6,dhuhr:12,asr:15,maghrib:18,isha:19};for(let k=0;k<3;k++){const p=n=>(isNaN(r[n])?12:r[n])/24;r={fajr:at(M.f,p('fajr'),-1),sunrise:at(.833,p('sunrise'),-1),dhuhr:noon(p('dhuhr')),asr:asr(o.hanafi?2:1,p('asr')),maghrib:at(.833,p('maghrib'),1),isha:M.im?at(.833,p('maghrib'),1)+M.im/60:at(M.i,p('isha'),1)}}
 // far north: never earlier/later than the share of the night
 const night=24-(r.maghrib-r.sunrise),hl=o.highLat||'angle',part=a=>hl=='middle'?.5:hl=='seventh'?1/7:a/60;
 if(hl!='none'){const f=part(M.f)*night;if(isNaN(r.fajr)||r.sunrise-r.fajr>f)r.fajr=r.sunrise-f;if(!M.im){const i=part(M.i)*night;if(isNaN(r.isha)||r.isha-r.maghrib>i)r.isha=r.maghrib+i}}
 for(const n in r)r[n]=fix(r[n]+off-o.lng/15,24);
 if(M.a)for(const n in M.a)r[n]+=M.a[n]/60;
 if(o.adjust)for(const n in o.adjust)r[n]+=o.adjust[n]/60;return r}
const mins=h=>Math.round(h*60),hm=(h,h24)=>{const t=fix(mins(h),1440),H=Math.floor(t/60),m=String(t%60).padStart(2,'0');return h24?String(H).padStart(2,'0')+':'+m:((H+11)%12+1)+':'+m};
function month(o,start,n){const [y,m,d]=start.split('-').map(Number),out=[];for(let i=0;i<(n||30);i++){const t=new Date(Date.UTC(y,m-1,d+i)),Y=t.getUTCFullYear(),Mo=t.getUTCMonth()+1,Da=t.getUTCDate();out.push({n:i+1,date:t,t:day(o,Y,Mo,Da)})}return out}
root.PT={METHODS,FIXED,offset,day,month,hm,mins};if(typeof module!='undefined')module.exports=root.PT})(typeof globalThis!='undefined'?globalThis:window);
