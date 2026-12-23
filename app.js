{
const $=i=>document.getElementById(i),Y=[2019,2020,2025,2026],NX=120,NY=110,LO=106.2,LA=-5.8,KX=.994,CELL=1.224;
const f0=v=>Math.round(v).toLocaleString('id-ID'),f1=v=>v.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const MODES={one:'Satu tahun',swipe:'Geser banding',diff:'Selisih',four:'4 peta',three:'3D'};
const POI=[['Bandara Soekarno-Hatta',106.656,-6.126],['Pelabuhan Tanjung Priok',106.885,-6.103],['Industri Cikarang',107.15,-6.3],['Industri Cikande',106.35,-6.2],['Cibinong',106.85,-6.482],['Monas',106.827,-6.175]];
const PAL=[[[0,0,255],[0,255,255],[255,255,0],[255,165,0],[255,0,0]],[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]]];
const DIF=[[24,92,170],[122,172,220],[232,232,228],[236,140,110],[178,24,43]],DR=80;
const S={mode:'swipe',y:2026,a:2020,b:2026,sel:-1,sw:.5,tab:'w',hover:null,P:[[106.35,-6.2],[107.15,-6.28]],yaw:-.5,sort:'2026',dir:-1};
let D,mask,W,H,view,dots=[],paths,oth,cols={},raf=0,timer=0,base=1;
const cv=$('cv'),cx=cv.getContext('2d');
const on=i=>$(i).checked;
const lerp=(P,t)=>{t=Math.max(0,Math.min(1,t))*4;const k=Math.min(3,t|0),u=t-k;return P[k].map((c,i)=>c+(P[k+1][i]-c)*u)};
const colour=v=>lerp(PAL[$('pal').value],v/200);
const probe=document.body.appendChild(document.createElement('i'));probe.hidden=true;
const readCols=()=>{for(const k of['bg','ink','dim','line','sea','land','act','y0','y1','y2','y3']){probe.style.color=`var(--${k})`;cols[k]=getComputedStyle(probe).color}};
// statistik zona
const zone=(y,r)=>{let s=0,n=0,h=0;const T=+$('thr').value;mask.forEach((m,i)=>{if(r<0?m>=0:m===r){const v=D.no2[y][i];s+=v;n++;if(v>=T)h++}});return{m:s/n,n,h:h*CELL,p:h/n*100}};
const dens=r=>r.p/r.a;
const at=(y,lo,la)=>{const i=Math.floor((lo-LO)*100),j=Math.floor((LA-la)*100);return i<0||j<0||i>=NX||j>=NY?null:D.no2[y][j*NX+i]};
// raster
const cache={};
const raster=key=>{const id=[key,$('pal').value,on('l-thr'),$('thr').value].join();if(cache[id])return cache[id];
 if(Object.keys(cache).length>40)for(const k in cache)delete cache[k];
 const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d'),im=g.createImageData(NX,NY),df=key==='d',A=D.no2[df?S.a:key],B=D.no2[S.b],T=+$('thr').value;
 for(let i=0;i<NX*NY;i++){const q=df?lerp(DIF,(B[i]-A[i]+DR)/(2*DR)):colour(A[i]);im.data.set([...q,on('l-thr')&&!(df?Math.max(A[i],B[i])>=T:A[i]>=T)?0:255],i*4)}
 g.putImageData(im,0,0);return cache[df?id+S.a+S.b:id]=c};
const rast=k=>{if(k==='d')for(const x in cache)if(x[0]==='d')delete cache[x];return raster(k)};
const X=lo=>(lo-LO)*KX,Yy=la=>LA-la;
const mkPath=rs=>{const p=new Path2D();rs.forEach(r=>{r.forEach(([a,b],i)=>i?p.lineTo(X(a),Yy(b)):p.moveTo(X(a),Yy(b)));p.closePath()});return p};
// kotak gambar: vp = {x,y,w,h,f}
const full=()=>({x:0,y:0,w:W,h:H,f:1});
const toS=(lo,la,v)=>[v.x+v.w/2+(X(lo)-view.x)*view.k*v.f,v.y+v.h/2+(Yy(la)-view.y)*view.k*v.f];
const toG=(x,y,v)=>[LO+((x-v.x-v.w/2)/(view.k*v.f)+view.x)/KX,LA-((y-v.y-v.h/2)/(view.k*v.f)+view.y)];
const halo=(t,x,y,sz,al='center',wt=700)=>{cx.font=`${wt} ${sz}px "Red Hat Text",sans-serif`;cx.textAlign=al;cx.lineJoin='round';cx.lineWidth=3.5;cx.strokeStyle='#ffffffd9';cx.strokeText(t,x,y);cx.fillStyle='#10242b';cx.fillText(t,x,y)};
const layer=(key,v,clip)=>{const dpr=devicePixelRatio||1,k=view.k*v.f;cx.save();cx.beginPath();cx.rect(...(clip||[v.x,v.y,v.w,v.h]));cx.clip();
 cx.fillStyle=cols.sea;cx.fillRect(v.x,v.y,v.w,v.h);cx.save();
 cx.translate(v.x+v.w/2-view.x*k,v.y+v.h/2-view.y*k);cx.scale(k,k);
 cx.fillStyle=cols.land;cx.fill(oth);paths.forEach(p=>cx.fill(p));
 if(on('l-no2')){cx.globalAlpha=$('op').value/100;cx.imageSmoothingEnabled=on('l-smo');cx.imageSmoothingQuality='high';cx.drawImage(rast(key),0,0,1.2*KX,1.1);cx.globalAlpha=1}
 if(on('l-dot')){const r=Math.max(1.3,Math.min(3,k/330))/k;cx.fillStyle='#10242b';cx.strokeStyle='#ffffffb0';cx.lineWidth=.8/k;cx.beginPath();dots.forEach(([a,b])=>{cx.moveTo(X(a)+r,Yy(b));cx.arc(X(a),Yy(b),r,0,7)});cx.stroke();cx.fill()}
 if(on('l-adm')){cx.strokeStyle='#10242b40';cx.lineWidth=.8/k;cx.stroke(oth);cx.strokeStyle='#10242bb0';cx.lineWidth=1.1/k;paths.forEach(p=>cx.stroke(p))}
 if(S.sel>=0){cx.strokeStyle='#fff';cx.lineWidth=5/k;cx.stroke(paths[S.sel]);cx.strokeStyle='#10242b';cx.lineWidth=2.4/k;cx.stroke(paths[S.sel])}
 cx.restore();
 const used=[];if(on('l-poi'))POI.forEach(([n,a,b])=>{const[x,y]=toS(a,b,v);cx.fillStyle='#10242b';cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.rect(x-4,y-4,8,8);cx.stroke();cx.fill();if(v.f>.7){halo(n,x+9,y+4,12,'left',500);used.push([x-6,y-9,x+12+cx.measureText(n).width,y+8])}});
 if(on('l-lab')){const order=S.sel>=0?[S.sel,...D.regions.keys()].filter((x,i,a)=>a.indexOf(x)===i):[...D.regions.keys()];
  order.forEach(i=>{const r=D.regions[i],c=r.n==='Kab. Bogor'?[106.62,-6.52]:r.c,[x,y]=toS(...c,v),s=v.f<.7?11:13;cx.font=`700 ${s}px "Red Hat Text",sans-serif`;const w=cx.measureText(r.n).width/2+3,b=[x-w,y-s,x+w,y+5];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))return;used.push(b);halo(r.n,x,y,s)})}
 cx.restore()};
const tag=(t,x,y,al)=>{cx.font='800 18px "Red Hat Display",sans-serif';const w=cx.measureText(t).width+18;if(al==='right')x-=w;cx.fillStyle='#10242b';cx.beginPath();cx.roundRect(x,y,w,30,6);cx.fill();cx.fillStyle='#fff';cx.textAlign='left';cx.fillText(t,x+9,y+21)};
const scale=()=>{const km=111.32/view.k,n=[1,2,5,10,20,50].find(n=>n/km>=60)||50,w=n/km,x=W/2-w/2,y=H-16;if(W<560)return;cx.strokeStyle='#fff';cx.lineWidth=5;const L=()=>{cx.beginPath();cx.moveTo(x,y-6);cx.lineTo(x,y);cx.lineTo(x+w,y);cx.lineTo(x+w,y-6);cx.stroke()};L();cx.strokeStyle='#10242b';cx.lineWidth=2;L();halo(n+' km',W/2,y-7,12)};
const line=()=>{const v=full(),[a,b]=S.P.map(p=>toS(...p,v));for(const[c,w]of[['#fff',6],['#10242b',2.6]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke()}
 [[a,'A'],[b,'B']].forEach(([p,t])=>{cx.fillStyle='#10242b';cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.arc(...p,13,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff';cx.font='700 14px sans-serif';cx.textAlign='center';cx.fillText(t,p[0],p[1]+5)});
 if(S.hp!=null){const x=a[0]+(b[0]-a[0])*S.hp,y=a[1]+(b[1]-a[1])*S.hp;cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,7,0,7);cx.fill();cx.fillStyle='#10242b';cx.beginPath();cx.arc(x,y,4,0,7);cx.fill()}};
// permukaan 3D
const surf=()=>{cx.fillStyle=cols.sea;cx.fillRect(0,0,W,H);const G=D.no2[S.y],c=Math.cos(S.yaw),s=Math.sin(S.yaw),k=Math.min(W/1.72,H/1.2)*(view.k/base),z=k*.34/200;
 const pr=(gx,gy,h)=>{const u=gx/NX*1.2-.6,w=gy/NY*1.1-.55,x=u*c-w*s,y=u*s+w*c;return[W/2+x*k,H*.56+y*k*.56-h*z,y]};
 const h=(i,j)=>G[Math.min(NY-1,j)*NX+Math.min(NX-1,i)],Q=[];
 for(let j=0;j<NY;j+=2)for(let i=0;i<NX;i+=2){const p=[[i,j],[i+2,j],[i+2,j+2],[i,j+2]].map(([a,b])=>pr(a,b,h(a,b)));Q.push([(p[0][2]+p[2][2])/2,p,h(i+1,j+1),(h(i,j)-h(i+2,j+2))])}
 Q.sort((a,b)=>a[0]-b[0]);
 const T=on('l-thr')?+$('thr').value:-1;
 for(const[,p,v,sl]of Q){const l=1+Math.max(-.22,Math.min(.14,sl/110)),q=v<T?[205,214,216]:colour(v),st=`rgb(${q.map(a=>Math.min(255,a*l)|0)})`;cx.fillStyle=cx.strokeStyle=st;cx.lineWidth=.8;cx.beginPath();p.forEach((a,i)=>i?cx.lineTo(a[0],a[1]):cx.moveTo(a[0],a[1]));cx.closePath();cx.fill();cx.stroke()}
 const gp=(lo,la)=>{const gx=Math.max(0,Math.min(NX,(lo-LO)*100)),gy=Math.max(0,Math.min(NY,(LA-la)*100));return pr(gx,gy,h(gx|0,gy|0)+1)};
 if(on('l-adm')){D.regions.forEach((r,i)=>{cx.strokeStyle=i===S.sel?'#10242b':'#10242b80';cx.lineWidth=i===S.sel?3:1;r.r.forEach(q=>{cx.beginPath();q.forEach((a,n)=>{const t=gp(...a);n?cx.lineTo(t[0],t[1]):cx.moveTo(t[0],t[1])});cx.stroke()})})}
 if(on('l-lab'))[['Jakarta',106.83,-6.19],['Kota Tangerang',106.6,-6.17],['Bekasi',107,-6.27],['Depok',106.82,-6.4],['Bogor',106.8,-6.6]].forEach(([n,a,b])=>{const p=gp(a,b);cx.strokeStyle='#10242b';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-26);cx.stroke();halo(n,p[0],p[1]-31,13)});
 tag(S.y+'',10,10)};
const draw=()=>{raf=0;if(!D||!W)return;const dpr=devicePixelRatio||1;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const m=S.mode,v=full();
 if(m==='three')return surf();
 if(m==='one'){layer(S.y,v);tag(S.y+'',10,10)}
 if(m==='diff'){layer('d',v);tag(`${S.b} dikurangi ${S.a}`,10,10)}
 if(m==='swipe'){const x=W*S.sw;layer(S.a,v,[0,0,x,H]);layer(S.b,v,[x,0,W-x,H]);if(x>80)tag(S.a+'',Math.min(10,x-70),10);if(W-x>130)tag(S.b+'',x+24,10)}
 if(m==='four')quads().forEach((q,i)=>{layer(Y[i],q);tag(Y[i]+'',q.x+8,q.y+8)});
 if(m!=='four'){scale();if(S.tab==='p')line()}};
const quads=()=>{const w=(W-3)/2,h=(H-3)/2;return[0,1,2,3].map(i=>({x:i%2*(w+3),y:(i>>1)*(h+3),w,h,f:.52}))};
const paint=()=>{raf||=requestAnimationFrame(draw)};
const vpAt=(x,y)=>S.mode==='four'?quads()[(x>W/2?1:0)+(y>H/2?2:0)]:full();
const home=()=>{base=Math.min(W/1.26,H/1.16);view={x:.6*KX,y:.55,k:base}};
const zoom=(f,x=W/2,y=H/2)=>{const v=vpAt(x,y),g=toG(x,y,v),k=Math.max(base*.7,Math.min(base*9,view.k*f));view.k=k;const n=toG(x,y,v);view.x+=X(g[0])-X(n[0]);view.y+=Yy(g[1])-Yy(n[1]);lim();paint()};
const lim=()=>{view.x=Math.max(0,Math.min(1.2,view.x));view.y=Math.max(0,Math.min(1.1,view.y))};
// panel
const legend=()=>{const d=S.mode==='diff',P=d?DIF:PAL[$('pal').value];$('leg').innerHTML=`${d?'Perubahan NO₂':'NO₂'} (µmol/m²)<i style="background:linear-gradient(90deg,${P.map(c=>`rgb(${c})`)})"></i><div>${(d?['−80 turun','0','naik +80']:[0,50,100,150,'200+']).map(t=>`<span>${t}</span>`).join('')}</div>`};
const read=()=>{const p=S.hover;if(!p||S.mode==='three'){$('pos').innerHTML=S.mode==='three'?'Seret untuk memutar':'Arahkan ke peta';return}
 const[lo,la]=p,ys=S.mode==='four'?Y:S.mode==='one'?[S.y]:[S.a,S.b],i=Math.floor((lo-LO)*100),j=Math.floor((LA-la)*100),r=at(2019,lo,la)==null?-1:mask[j*NX+i];
 const vs=ys.map(y=>[y,at(y,lo,la)]);$('pos').innerHTML=`${r>=0?`<b>${D.regions[r].n}</b><br>`:''}${vs[0][1]==null?'Di luar data<br>':vs.map(([y,v])=>`${y}: <b>${v>=200?'200+':v}</b>`).join(' · ')+'<br>'}${f3(la)} LS, ${f3(lo)} BT`};
const f3=v=>Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:3,maximumFractionDigits:3})+'°';
const cy=()=>S.mode==='one'||S.mode==='three'||S.mode==='four'?S.y:S.b;
const info=()=>{const r=D.regions[S.sel],y=cy(),z=Object.fromEntries(Y.map(k=>[k,zone(k,S.sel)])),mx=200,c=(z[y].m/z[2019].m-1)*100;
 $('info').innerHTML=`<div class="top"><h3 style="font-size:22px">${r?r.n:'Jabodetabek'}</h3>${r?'<button id="all">Semua</button>':''}</div><p style="margin-top:10px"><span class="num">${f0(z[y].m)}</span> µmol/m² pada ${y}</p>${y!==2019?`<small>${c<0?'Turun':'Naik'} ${f0(Math.abs(c))}% dari 2019</small>`:''}<div style="margin-top:12px">${Y.map((k,i)=>`<div class="yb"><span>${k}</span><i style="width:${z[k].m/mx*100}%;background:var(--y${i})"></i><span>${f0(z[k].m)}</span></div>`).join('')}</div><dl class="kv"><dt>Area di atas ${$('thr').value} µmol/m²</dt><dd>${f0(z[y].h)} km² (${f0(z[y].p)}%)</dd>${r?`<dt>Penduduk (${r.y})</dt><dd>${f0(r.p)}</dd><dt>Kepadatan</dt><dd>${f0(dens(r))}/km²</dd>`:`<dt>Penduduk (2022/2024)</dt><dd>${f1(D.regions.reduce((s,r)=>s+r.p,0)/1e6)} juta</dd>`}</dl>`;
 if(r)$('all').onclick=()=>sel(-1);
 $('rk').textContent=`Urutan wilayah, ${y}`;const L=D.regions.map((r,i)=>[i,r.n,zone(y,i).m]).sort((a,b)=>b[2]-a[2]);
 $('rank').innerHTML=L.map(([i,n,v])=>`<button data-i="${i}" aria-pressed="${i===S.sel}" style="--w:${v/L[0][2]*100}%"><span>${n}</span><span>${f0(v)}</span></button>`).join('')};
const sel=i=>{S.sel=i;info();paint();scatter()};
const time=()=>{const m=S.mode,o=(id,v)=>`<select id="${id}" aria-label="Tahun">${Y.map(y=>`<option${y===v?' selected':''}>${y}</option>`).join('')}</select>`;
 const N={2019:'sebelum pandemi',2020:'saat pandemi',2025:'sesudah pandemi',2026:'sesudah pandemi'};
 if(m==='swipe'||m==='diff'){$('time').innerHTML=`<b>Bandingkan</b>${o('ya',S.a)}<span>dengan</span>${o('yb',S.b)}<button id="tk">Tukar</button><small>${N[S.a]} → ${N[S.b]}</small>`;
  $('ya').onchange=e=>{S.a=+e.target.value;sync()};$('yb').onchange=e=>{S.b=+e.target.value;sync()};$('tk').onclick=()=>{[S.a,S.b]=[S.b,S.a];sync()}}
 else{$('time').innerHTML=(m==='four'?'<b>Statistik tahun</b>':`<button id="pl">${timer?'Jeda':'Putar'}</button>`)+Y.map(y=>`<button data-y="${y}" aria-pressed="${y===S.y}">${y}</button>`).join('')+`<small>${N[S.y]}</small>`;
  $('time').querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{stop();S.y=+b.dataset.y;sync()});
  if($('pl'))$('pl').onclick=()=>{if(timer)stop();else timer=setInterval(()=>{S.y=Y[(Y.indexOf(S.y)+1)%4];sync()},1400);time()}}};
const stop=()=>{clearInterval(timer);timer=0};
const sync=()=>{$('modes').innerHTML=Object.entries(MODES).map(([k,t])=>`<button data-m="${k}" id="m-${k}" aria-pressed="${k===S.mode}">${t}</button>`).join('');$('sw').hidden=S.mode!=='swipe';$('sw').style.left=S.sw*100+'%';$('sw').setAttribute('aria-valuenow',Math.round(S.sw*100));time();legend();read();info();paint()};
$('modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;stop();S.mode=b.dataset.m;home();sync();$('m-'+S.mode).focus()};
$('rank').onclick=e=>{const b=e.target.closest('button');if(b)sel(+b.dataset.i===S.sel?-1:+b.dataset.i)};
// profil garis
const smp=(y,t)=>{const[a,b]=S.P;return at(y,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)};
const plen=()=>Math.hypot((S.P[1][0]-S.P[0][0])*110.7,(S.P[1][1]-S.P[0][1])*110.6);
const prof=()=>{const s=$('prof'),w=s.clientWidth;if(!w)return;const L=30,B=230,T=8,n=90,x=t=>L+(w-L-6)*t,y=v=>B-(B-T)*v/200;
 s.innerHTML=[0,50,100,150,200].map(v=>`<path d="M${L} ${y(v)}H${w-6}" stroke="var(--line)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')+`<text x="${L}" y="250">A</text><text x="${w-6}" y="250" text-anchor="end">B, ${f0(plen())} km</text>`+Y.map((k,i)=>{let d='',pen=0;for(let q=0;q<=n;q++){const v=smp(k,q/n);if(v==null){pen=0;continue}d+=(pen?'L':'M')+x(q/n).toFixed(1)+' '+y(v).toFixed(1);pen=1}return`<path d="${d}" fill="none" stroke="var(--y${i})" stroke-width="${k===2026?3:2}"/>`}).join('')+(S.hp!=null?`<path d="M${x(S.hp)} ${T}V${B}" stroke="var(--ink)"/>`:'');
 $('pread').innerHTML=`<small>${S.hp!=null?`${f1(plen()*S.hp)} km dari A`:'Arahkan ke grafik untuk membaca nilai'}</small><div class="key" style="margin-top:6px">${Y.map((k,i)=>`<span><i style="background:var(--y${i})"></i>${k}${S.hp!=null?`: <b>${smp(k,S.hp)??'–'}</b>`:''}</span>`).join('')}</div>`};
$('prof').onpointermove=e=>{const r=$('prof').getBoundingClientRect();S.hp=Math.max(0,Math.min(1,(e.clientX-r.left-30)/(r.width-36)));prof();paint()};
$('prof').onpointerleave=()=>{S.hp=null;prof();paint()};
const tab=t=>{S.tab=t;for(const k of['w','p']){$('p-'+k).hidden=k!==t;$('t-'+k).setAttribute('aria-selected',k===t)}if(t==='p'&&(S.mode==='four'||S.mode==='three')){S.mode='one';home();sync()}prof();paint()};
$('t-w').onclick=()=>tab('w');$('t-p').onclick=()=>tab('p');
// interaksi peta
const pts=new Map();let grab=null,moved=0,pinch=0;
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{if(!D)return;cv.setPointerCapture(e.pointerId);const p=loc(e);pts.set(e.pointerId,p);moved=0;grab='pan';
 if(S.tab==='p'&&S.mode!=='four'&&S.mode!=='three')S.P.forEach((q,i)=>{const s=toS(...q,full());if(Math.hypot(s[0]-p[0],s[1]-p[1])<26)grab=i});
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}};
cv.onpointermove=e=>{if(!D)return;const p=loc(e),q=pts.get(e.pointerId);S.hover=toG(...p,vpAt(...p));
 if(q){const dx=p[0]-q[0],dy=p[1]-q[1];pts.set(e.pointerId,p);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(d/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pinch=d;moved=99}
  else{moved+=Math.abs(dx)+Math.abs(dy);if(typeof grab==='number'){S.P[grab]=[Math.max(LO,Math.min(LO+1.199,S.hover[0])),Math.max(LA-1.099,Math.min(LA,S.hover[1]))];prof()}
   else if(moved>4){if(S.mode==='three')S.yaw+=dx*.008;else{const k=view.k*vpAt(...p).f;view.x-=dx/k;view.y-=dy/k;lim()}}paint()}}
 read()};
const up=e=>{if(!pts.delete(e.pointerId))return;if(e.type==='pointerup'&&moved<=4&&grab==='pan'&&S.mode!=='three'&&S.hover){const[lo,la]=S.hover;const v=at(2019,lo,la),m=v==null?-1:mask[Math.floor((LA-la)*100)*NX+Math.floor((lo-LO)*100)];sel(m===S.sel?-1:m);if(S.tab!=='w'&&m>=0)tab('w')}grab=null};
cv.onpointerup=up;cv.onpointercancel=up;cv.onpointerleave=()=>{if(!pts.size){S.hover=null;read()}};
cv.addEventListener('wheel',e=>{if(!D)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),...loc(e))},{passive:false});
cv.onkeydown=e=>{const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(a){e.preventDefault();if(S.mode==='three')S.yaw+=a[0]*.1;else{view.x+=a[0]*50/view.k;view.y+=a[1]*50/view.k;lim()}paint()}else if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(1/1.3)};
$('zi').onclick=()=>zoom(1.4);$('zo').onclick=()=>zoom(1/1.4);$('zh').onclick=()=>{home();S.yaw=-.5;paint()};
const sw=$('sw'),setSw=v=>{S.sw=Math.max(.02,Math.min(.98,v));sw.style.left=S.sw*100+'%';sw.setAttribute('aria-valuenow',Math.round(S.sw*100));paint()};
sw.onpointerdown=e=>sw.setPointerCapture(e.pointerId);sw.onpointermove=e=>{if(sw.hasPointerCapture(e.pointerId))setSw(loc(e)[0]/W)};
sw.onkeydown=e=>{const d={ArrowLeft:-.03,ArrowRight:.03}[e.key];if(d){e.preventDefault();setSw(S.sw+d)}};
for(const i of['l-no2','l-dot','l-adm','l-lab','l-poi','l-thr','l-smo'])$(i).onchange=paint;
$('op').oninput=e=>{$('o-op').textContent=e.target.value+'%';paint()};
$('thr').oninput=e=>{$('o-thr').textContent=e.target.value+' µmol/m²';$('l-thr').checked=true;info();paint()};
$('pal').onchange=()=>{legend();classes();paint()};
// analisis
const classes=()=>{const E=[0,50,100,150,999],n=mask.filter(m=>m>=0).length,c=[25,75,125,190].map(v=>`rgb(${colour(v).map(Math.round)})`),nm=['di bawah 50','50–100','100–150','150 ke atas'];
 const R=Y.map(y=>E.slice(0,4).map((a,i)=>D.no2[y].reduce((s,v,k)=>s+(mask[k]>=0&&v>=a&&v<E[i+1]),0)));
 $('cls').innerHTML=Y.map((y,i)=>`<div class="cls"><span><b>${y}</b><span>di atas 100: <b>${f0((R[i][2]+R[i][3])*CELL)} km²</b></span></span><div>${R[i].map((v,j)=>v?`<i title="${nm[j]}: ${f0(v*CELL)} km²" style="width:${v/n*100}%;background:${c[j]}"></i>`:'').join('')}</div></div>`).join('');
 $('ckey').innerHTML=nm.map((t,i)=>`<span><i style="background:${c[i]}"></i>${t}</span>`).join('')+'<span>µmol/m²</span>';
 const hi=i=>f0((R[i][2]+R[i][3])*CELL),m=Y.map(y=>f0(zone(y,-1).m));
 $('sum').textContent=`Area di atas 100 µmol/m² turun dari ${hi(0)} km² (2019) menjadi ${hi(1)} km² (2020), lalu mencapai ${hi(3)} km² pada 2026. Rata-rata Jabodetabek 2025 (${m[2]}) masih mirip 2019 (${m[0]}); yang berubah adalah puncak di pusat Jakarta. Lonjakan luas baru terlihat pada 2026 (${m[3]}).`};
const scatter=()=>{const s=$('sca'),w=s.clientWidth;if(!w)return;const y=+$('sy').value,L=36,B=290,T=10,X0=1500,X1=26000,x=v=>L+(w-L-14)*Math.log(v/X0)/Math.log(X1/X0),yy=v=>B-(B-T)*v/200,P=D.regions.map((r,i)=>({i,n:r.n,d:dens(r),v:zone(y,i).m}));
 let o=[0,50,100,150,200].map(v=>`<path d="M${L} ${yy(v)}H${w}" stroke="var(--line)"/><text x="${L-7}" y="${yy(v)+4}" text-anchor="end">${v}</text>`).join('')+[2000,5000,10000,20000].map(v=>`<text x="${x(v)}" y="${B+19}" text-anchor="middle">${f0(v)}</text>`).join('')+`<text x="${w}" y="${B+38}" text-anchor="end">penduduk per km² (skala log)</text>`;
 const used=[];P.forEach(p=>{const a=x(p.d),b=yy(p.v);used.push([a-7,b-7,a+7,b+7])});
 P.sort((a,b)=>(b.i===S.sel)-(a.i===S.sel));
 P.forEach(p=>{const a=x(p.d),b=yy(p.v),tw=p.n.length*7.2;o+=`<circle data-i="${p.i}" cx="${a}" cy="${b}" r="${p.i===S.sel?9:6.5}" fill="var(--act)" stroke="var(--bg)" stroke-width="2" style="cursor:pointer"><title>${p.n}: ${f0(p.v)} µmol/m², ${f0(p.d)}/km²</title></circle>`;
  for(const[lx,ly,an]of[[a+10,b+4,'start'],[a-10,b+4,'end'],[a,b-12,'middle'],[a,b+20,'middle'],[a+8,b-12,'end'],[a+8,b+20,'end']]){const l=an==='start'?lx:an==='end'?lx-tw:lx-tw/2,q=[l,ly-11,l+tw,ly+3];if(q[0]<L||q[2]>w+2||used.some(u=>q[0]<u[2]&&q[2]>u[0]&&q[1]<u[3]&&q[3]>u[1]))continue;used.push(q);o+=`<text x="${lx}" y="${ly}" text-anchor="${an}" style="fill:var(--ink)">${p.n}</text>`;break}});
 s.innerHTML=o;const u=P.map(p=>Math.log(p.d)),v=P.map(p=>p.v),mean=a=>a.reduce((s,q)=>s+q,0)/a.length,mu=mean(u),mv=mean(v),r=u.reduce((s,q,i)=>s+(q-mu)*(v[i]-mv),0)/Math.sqrt(u.reduce((s,q)=>s+(q-mu)**2,0)*v.reduce((s,q)=>s+(q-mv)**2,0));
 $('scn').textContent=`Korelasi r = ${r.toLocaleString('id-ID',{maximumFractionDigits:2})} dari 13 wilayah, NO₂ ${y}. Klik titik untuk memilih wilayahnya di peta.`};
$('sca').onclick=e=>{const c=e.target.closest('circle');if(c)sel(+c.dataset.i)};
const COL=[['n','Wilayah'],['d','Penduduk/km²'],...Y.map(y=>[y+'',y+'']),['c','2020 ke 2026']];
const rows=()=>D.regions.map((r,i)=>{const o={i,n:r.n,d:dens(r)};Y.forEach(y=>o[y]=zone(y,i).m);o.c=(o[2026]/o[2020]-1)*100;return o});
const table=()=>{const k=S.sort,R=rows().sort((a,b)=>(k==='n'?a.n.localeCompare(b.n):a[k]-b[k])*S.dir);
 $('th').innerHTML='<tr>'+COL.map(([c,t])=>`<th aria-sort="${c===k?(S.dir<0?'descending':'ascending'):'none'}"><button data-c="${c}">${t}${c===k?(S.dir<0?' ↓':' ↑'):''}</button></th>`).join('')+'</tr>';
 $('tb').innerHTML=R.map(r=>`<tr><td>${r.n}</td><td>${f0(r.d)}</td>${Y.map(y=>`<td>${f0(r[y])}</td>`).join('')}<td>+${f0(r.c)}%</td></tr>`).join('')};
$('th').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;S.dir=c===S.sort?-S.dir:c==='n'?1:-1;S.sort=c;table();$('th').querySelector(`[data-c="${c}"]`).focus()};
$('csv').onclick=async()=>{const t='wilayah,penduduk_per_km2,'+Y.map(y=>'no2_'+y).join()+'\n'+rows().map(r=>[r.n,Math.round(r.d),...Y.map(y=>r[y].toFixed(1))].join()).join('\n');let ok=1;try{await navigator.clipboard.writeText(t)}catch{ok=0}$('csv').textContent=ok?'Tersalin':'Gagal menyalin';setTimeout(()=>$('csv').textContent='Salin CSV',2000)};
$('sy').innerHTML=Y.map(y=>`<option${y===2026?' selected':''}>${y}</option>`).join('');$('sy').onchange=scatter;
const size=()=>{const r=$('map').getBoundingClientRect(),d=devicePixelRatio||1;if(r.width===W&&r.height===H)return;const was=view&&view.k/base;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;if(!view||Math.abs(was-1)<.01)home();else base=Math.min(W/1.26,H/1.16);paint()};
fetch('data.json').then(r=>r.json()).then(d=>{D=d;for(const y of Y)D.no2[y]=D.no2[y].flat();mask=D.mask.flat();
 paths=D.regions.map(r=>mkPath(r.r));oth=mkPath(D.other);
 let s=7;const rnd=()=>{s=s*16807%2147483647;return s/2147483647};
 D.regions.forEach((r,i)=>{const c=[];mask.forEach((m,k)=>m===i&&c.push(k));for(let n=Math.round(r.p/20000);n--;){const k=c[rnd()*c.length|0];dots.push([LO+(k%NX+rnd())/100,LA-((k/NX|0)+rnd())/100])}});
 readCols();size();$('load').hidden=true;sync();classes();scatter();table();
 const ro=new ResizeObserver(()=>{size();prof();scatter()});ro.observe($('map'));ro.observe($('sca'));
 const th=()=>{readCols();paint()};const mo=new MutationObserver(th);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',th);
 document.fonts?.ready.then(paint)}).catch(()=>$('load').textContent='Data peta gagal dimuat. Muat ulang halaman ini.');
}
