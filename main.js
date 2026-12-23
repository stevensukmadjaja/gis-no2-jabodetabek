{
const $=i=>document.getElementById(i),Y=[2019,2020,2025,2026],NX=120,NY=110,LO=106.2,LA=-5.8,KX=.994,CELL=1.224;
const f0=v=>Math.round(v).toLocaleString('id-ID'),f1=v=>v.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});
const MODES={one:'Satu tahun',swipe:'Geser',four:'4 peta',three:'Intensitas 3D'};
const PAL=[[[0,0,255],[0,255,255],[255,255,0],[255,165,0],[255,0,0]],[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]]];
const S={mode:'swipe',y:2026,a:2020,b:2026,sel:-1,sw:.5,tab:'w',hover:null,P:[[106.35,-6.2],[107.15,-6.28]],yaw:-.5};
let D,mask,W,H,view,paths,oth,raf=0,timer=0,base=1;
const cv=$('cv'),cx=cv.getContext('2d');
const on=i=>$(i).checked;
const lerp=(P,t)=>{t=Math.max(0,Math.min(1,t))*4;const k=Math.min(3,t|0),u=t-k;return P[k].map((c,i)=>c+(P[k+1][i]-c)*u)};
const colour=v=>lerp(PAL[$('pal').value],v/200);
const cols={sea:'#e6edf0',land:'#fbf9f4'},YC=['#a3abb2','#2f6fb5','#5c646b','#d6322a'];
// statistik zona
const zone=(y,r)=>{let s=0,n=0,h=0;const T=+$('thr').value;mask.forEach((m,i)=>{if(r<0?m>=0:m===r){const v=D.no2[y][i];s+=v;n++;if(v>=T)h++}});return{m:s/n,n,h:h*CELL,p:h/n*100}};
const at=(y,lo,la)=>{const i=Math.floor((lo-LO)*100),j=Math.floor((LA-la)*100);return i<0||j<0||i>=NX||j>=NY?null:D.no2[y][j*NX+i]};
// raster
const cache={};
const raster=key=>{const id=[key,$('pal').value,on('l-thr'),$('thr').value].join();if(cache[id])return cache[id];
 if(Object.keys(cache).length>40)for(const k in cache)delete cache[k];
 const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d'),im=g.createImageData(NX,NY),A=D.no2[key],T=+$('thr').value;
 for(let i=0;i<NX*NY;i++){im.data.set([...colour(A[i]),on('l-thr')&&A[i]<T?0:255],i*4)}
 g.putImageData(im,0,0);return cache[id]=c};
const X=lo=>(lo-LO)*KX,Yy=la=>LA-la;
const mkPath=rs=>{const p=new Path2D();rs.forEach(r=>{r.forEach(([a,b],i)=>i?p.lineTo(X(a),Yy(b)):p.moveTo(X(a),Yy(b)));p.closePath()});return p};
// kotak gambar: vp = {x,y,w,h,f}
const full=()=>({x:0,y:0,w:W,h:H,f:1});
const toS=(lo,la,v)=>[v.x+v.w/2+(X(lo)-view.x)*view.k*v.f,v.y+v.h/2+(Yy(la)-view.y)*view.k*v.f];
const toG=(x,y,v)=>[LO+((x-v.x-v.w/2)/(view.k*v.f)+view.x)/KX,LA-((y-v.y-v.h/2)/(view.k*v.f)+view.y)];
const halo=(t,x,y,sz,al='center',wt=700)=>{cx.font=`${wt} ${sz}px Hanken,sans-serif`;cx.textAlign=al;cx.lineJoin='round';cx.lineWidth=3.5;cx.strokeStyle='#ffffffd9';cx.strokeText(t,x,y);cx.fillStyle='#16191c';cx.fillText(t,x,y)};
const layer=(key,v,clip)=>{const dpr=devicePixelRatio||1,k=view.k*v.f;cx.save();cx.beginPath();cx.rect(...(clip||[v.x,v.y,v.w,v.h]));cx.clip();
 cx.fillStyle=cols.sea;cx.fillRect(v.x,v.y,v.w,v.h);cx.save();
 cx.translate(v.x+v.w/2-view.x*k,v.y+v.h/2-view.y*k);cx.scale(k,k);
 cx.fillStyle=cols.land;cx.fill(oth);paths.forEach(p=>cx.fill(p));
 if(on('l-no2')){cx.globalAlpha=$('op').value/100;cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(raster(key),0,0,1.2*KX,1.1);cx.globalAlpha=1}
 if(on('l-adm')){cx.strokeStyle='#16191c40';cx.lineWidth=.8/k;cx.stroke(oth);cx.strokeStyle='#16191cb0';cx.lineWidth=1.1/k;paths.forEach(p=>cx.stroke(p))}
 if(S.sel>=0){cx.strokeStyle='#fff';cx.lineWidth=5/k;cx.stroke(paths[S.sel]);cx.strokeStyle='#16191c';cx.lineWidth=2.4/k;cx.stroke(paths[S.sel])}
 cx.restore();
 const used=[];
 if(on('l-lab')){const order=S.sel>=0?[S.sel,...D.regions.keys()].filter((x,i,a)=>a.indexOf(x)===i):[...D.regions.keys()];
  order.forEach(i=>{const r=D.regions[i],c=r.n==='Kab. Bogor'?[106.62,-6.52]:r.c,[x,y]=toS(...c,v),s=v.f<.7?11:13;cx.font=`700 ${s}px Hanken,sans-serif`;const w=cx.measureText(r.n).width/2+3,b=[x-w,y-s,x+w,y+5];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))return;used.push(b);halo(r.n,x,y,s)})}
 cx.restore()};
const tag=(t,x,y,al)=>{cx.font='650 16px Hanken,sans-serif';const w=cx.measureText(t).width+18;if(al==='right')x-=w;cx.fillStyle='#16191c';cx.beginPath();cx.roundRect(x,y,w,30,8);cx.fill();cx.fillStyle='#fff';cx.textAlign='left';cx.fillText(t,x+9,y+21)};
const scale=()=>{const km=111.32/view.k,n=[1,2,5,10,20,50].find(n=>n/km>=60)||50,w=n/km,x=W/2-w/2,y=H-16;if(W<560)return;cx.strokeStyle='#fff';cx.lineWidth=5;const L=()=>{cx.beginPath();cx.moveTo(x,y-6);cx.lineTo(x,y);cx.lineTo(x+w,y);cx.lineTo(x+w,y-6);cx.stroke()};L();cx.strokeStyle='#16191c';cx.lineWidth=2;L();halo(n+' km',W/2,y-7,12)};
const line=()=>{const v=full(),[a,b]=S.P.map(p=>toS(...p,v));for(const[c,w]of[['#fff',6],['#16191c',2.6]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.stroke()}
 [[a,'A'],[b,'B']].forEach(([p,t])=>{cx.fillStyle='#16191c';cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.arc(...p,13,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff';cx.font='700 14px sans-serif';cx.textAlign='center';cx.fillText(t,p[0],p[1]+5)});
 if(S.hp!=null){const x=a[0]+(b[0]-a[0])*S.hp,y=a[1]+(b[1]-a[1])*S.hp;cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,7,0,7);cx.fill();cx.fillStyle='#16191c';cx.beginPath();cx.arc(x,y,4,0,7);cx.fill()}};
// permukaan 3D
const surf=()=>{cx.fillStyle=cols.sea;cx.fillRect(0,0,W,H);const G=D.no2[S.y],c=Math.cos(S.yaw),s=Math.sin(S.yaw),k=Math.min(W/(W<500?2.15:1.85),H/1.2)*(view.k/base),z=k*.34/200;
 const pr=(gx,gy,h)=>{const u=gx/NX*1.2-.6,w=gy/NY*1.1-.55,x=u*c-w*s,y=u*s+w*c;return[W/2+x*k,H*.56+y*k*.56-h*z,y]};
 const h=(i,j)=>G[Math.min(NY-1,j)*NX+Math.min(NX-1,i)],Q=[];
 for(let j=0;j<NY;j+=2)for(let i=0;i<NX;i+=2){const p=[[i,j],[i+2,j],[i+2,j+2],[i,j+2]].map(([a,b])=>pr(a,b,h(a,b)));Q.push([(p[0][2]+p[2][2])/2,p,h(i+1,j+1),(h(i,j)-h(i+2,j+2))])}
 Q.sort((a,b)=>a[0]-b[0]);
 const T=on('l-thr')?+$('thr').value:-1;
 for(const[,p,v,sl]of Q){const l=1+Math.max(-.22,Math.min(.14,sl/110)),q=v<T?[205,214,216]:colour(v),st=`rgb(${q.map(a=>Math.min(255,a*l)|0)})`;cx.fillStyle=cx.strokeStyle=st;cx.lineWidth=.8;cx.beginPath();p.forEach((a,i)=>i?cx.lineTo(a[0],a[1]):cx.moveTo(a[0],a[1]));cx.closePath();cx.fill();cx.stroke()}
 const gp=(lo,la)=>{const gx=Math.max(0,Math.min(NX,(lo-LO)*100)),gy=Math.max(0,Math.min(NY,(LA-la)*100));return pr(gx,gy,h(gx|0,gy|0)+1)};
 if(on('l-adm')){D.regions.forEach((r,i)=>{cx.strokeStyle=i===S.sel?'#16191c':'#16191c80';cx.lineWidth=i===S.sel?3:1;r.r.forEach(q=>{cx.beginPath();q.forEach((a,n)=>{const t=gp(...a);n?cx.lineTo(t[0],t[1]):cx.moveTo(t[0],t[1])});cx.stroke()})})}
 if(on('l-lab'))[['Jakarta',106.83,-6.19],['Kota Tangerang',106.6,-6.17],['Bekasi',107,-6.27],['Depok',106.82,-6.4],['Bogor',106.8,-6.6]].forEach(([n,a,b])=>{const p=gp(a,b);cx.strokeStyle='#16191c';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(p[0],p[1]-26);cx.stroke();halo(n,p[0],p[1]-31,13)});
 {const a=[[0,0],[NX,0],[NX,NY],[0,NY]].reduce((m,p)=>pr(...p,0)[0]<pr(...m,0)[0]?p:m);cx.strokeStyle='#16191c';cx.lineWidth=1.6;const q=pr(...a,0),t=pr(...a,200);cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(t[0],t[1]);cx.stroke();[0,100,200].forEach(v=>{const p=pr(...a,v);cx.strokeStyle='#16191c';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(p[0]-5,p[1]);cx.lineTo(p[0],p[1]);cx.stroke();halo(v+'',p[0]-9,p[1]+4,12,'right',600)});halo('Kadar NO₂',Math.max(34,t[0]),t[1]-13,12,'center',650)}
 tag(S.y+'',W/2-27,16)};
const draw=()=>{raf=0;if(!D||!W)return;const dpr=devicePixelRatio||1;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);const m=S.mode,v=full();
 if(m==='three')return surf();
 if(m==='one'){layer(S.y,v);tag(S.y+'',W/2-27,16)}
 if(m==='swipe'){const x=W*S.sw;layer(S.a,v,[0,0,x,H]);layer(S.b,v,[x,0,W-x,H]);const ty=W<700?64:16;if(x>90)tag(S.a+'',x-14,ty,'right');if(W-x>90)tag(S.b+'',x+14,ty)}
 if(m==='four')quads().forEach((q,i)=>{layer(Y[i],q);tag(Y[i]+'',q.x+q.w/2-27,q.y+(i<2&&W<500?62:14))});
 if(m!=='four'){scale();if(S.tab==='p')line()}};
const quads=()=>{const w=(W-3)/2,h=(H-3)/2;return[0,1,2,3].map(i=>({x:i%2*(w+3),y:(i>>1)*(h+3),w,h,f:.52}))};
const paint=()=>{raf||=requestAnimationFrame(draw)};
const vpAt=(x,y)=>S.mode==='four'?quads()[(x>W/2?1:0)+(y>H/2?2:0)]:full();
const home=()=>{base=Math.min(W/1.26,H/1.16);view={x:.6*KX,y:.55,k:base}};
const zoom=(f,x=W/2,y=H/2)=>{const v=vpAt(x,y),g=toG(x,y,v),k=Math.max(base*.7,Math.min(base*9,view.k*f));view.k=k;const n=toG(x,y,v);view.x+=X(g[0])-X(n[0]);view.y+=Yy(g[1])-Yy(n[1]);lim();paint()};
const lim=()=>{view.x=Math.max(0,Math.min(1.2,view.x));view.y=Math.max(0,Math.min(1.1,view.y))};
// panel
const legend=()=>{const t=S.mode==='three';$('leg').innerHTML=`${t?'Kadar NO₂':'NO₂'}, µmol/m²<i style="background:linear-gradient(90deg,${PAL[$('pal').value].map(c=>`rgb(${c})`)})"></i><div>${[0,50,100,150,'200+'].map(t=>`<span>${t}</span>`).join('')}</div>`;$('not').hidden=!t};
const read=()=>{const p=S.hover,o=$('pos');o.hidden=!p||S.mode==='three';if(o.hidden)return;
 const[lo,la]=p,ys=S.mode==='four'?Y:S.mode==='one'?[S.y]:[S.a,S.b],i=Math.floor((lo-LO)*100),j=Math.floor((LA-la)*100),r=at(2019,lo,la)==null?-1:mask[j*NX+i],vs=ys.map(y=>[y,at(y,lo,la)]);
 o.innerHTML=`${r>=0?`<b>${D.regions[r].n}</b><br>`:''}${vs[0][1]==null?'Di luar data':vs.map(([y,v])=>`${y}: <b>${v>=200?'200+':v}</b>`).join(', ')}<br><span class="muted">${f3(la)} LS, ${f3(lo)} BT</span>`};
const f3=v=>Math.abs(v).toLocaleString('id-ID',{minimumFractionDigits:3,maximumFractionDigits:3})+'°';
const cy=()=>S.mode==='one'||S.mode==='three'||S.mode==='four'?S.y:S.b;
const info=()=>{const r=D.regions[S.sel],y=cy(),z=Object.fromEntries(Y.map(k=>[k,zone(k,S.sel)])),c=Math.round((z[y].m/z[2019].m-1)*100),T=$('thr').value,mx=Math.max(...Y.map(k=>z[k].m));
 $('info').innerHTML=`<div class="hd"><h2>${r?r.n:'Jabodetabek'}</h2>${r?'<button id="all">Lihat semua</button>':''}</div><p style="margin-top:14px"><span class="big">${f0(z[y].m)}</span><span>µmol/m²</span></p><p class="muted" style="margin-top:8px">Rata-rata ${y}${y===2019?', sebelum pandemi':c?`, ${Math.abs(c)}% ${c<0?'lebih rendah':'lebih tinggi'} dari 2019`:', sama dengan 2019'}</p><div class="cols">${Y.map(k=>`<div${k===y?' class="on"':''}>${f0(z[k].m)}<i style="height:${z[k].m/mx*84}px"></i><span>${k}</span></div>`).join('')}</div><p id="area">${z[y].h?`<b>${f0(z[y].h)} km²</b> (${f0(z[y].p)}%) di atas ${T} µmol/m²`:`Tidak ada area di atas ${T} µmol/m²`}</p>`;
 if(r)$('all').onclick=()=>sel(-1);
 $('rk').textContent=`NO₂ per wilayah, ${y}`;const L=D.regions.map((r,i)=>[i,r.n,zone(y,i).m]).sort((a,b)=>b[2]-a[2]);
 $('rank').innerHTML=L.map(([i,n,v])=>`<button data-i="${i}" aria-pressed="${i===S.sel}" style="--w:${v/2}%"><span>${n}</span><i></i><b>${f0(v)}</b></button>`).join('')};
const sel=i=>{S.sel=i;info();paint();dumb()};
const time=()=>{const m=S.mode,o=(id,v,l)=>`<select id="${id}" aria-label="${l}">${Y.map(y=>`<option${y===v?' selected':''}>${y}</option>`).join('')}</select>`;
 if(m==='swipe'){$('time').innerHTML=`${o('ya',S.a,'Tahun pertama')}dan${o('yb',S.b,'Tahun kedua')}<button id="tk">Tukar</button>`;
  $('ya').onchange=e=>{S.a=+e.target.value;sync();$('ya').focus()};$('yb').onchange=e=>{S.b=+e.target.value;sync();$('yb').focus()};$('tk').onclick=()=>{[S.a,S.b]=[S.b,S.a];sync();$('tk').focus()}}
 else{$('time').innerHTML=(m==='four'?'':`<button id="pl">${timer?'Berhenti':'Putar'}</button>`)+Y.map(y=>`<button data-y="${y}" id="y${y}" aria-pressed="${y===S.y}">${y}</button>`).join('');
  $('time').querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{stop();S.y=+b.dataset.y;sync();$('y'+S.y).focus()});
  if($('pl'))$('pl').onclick=()=>{if(timer)stop();else timer=setInterval(()=>{S.y=Y[(Y.indexOf(S.y)+1)%4];sync()},1400);time();$('pl').focus()}}};
const stop=()=>{clearInterval(timer);timer=0};
const sync=()=>{$('modes').innerHTML=Object.entries(MODES).map(([k,t])=>`<button data-m="${k}" id="m-${k}" aria-pressed="${k===S.mode}">${t}</button>`).join('');$('sw').hidden=S.mode!=='swipe';$('sw').style.left=S.sw*100+'%';$('sw').setAttribute('aria-valuenow',Math.round(S.sw*100));time();legend();read();info();paint();touch()};
$('modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;stop();S.mode=b.dataset.m;home();sync();$('m-'+S.mode).focus()};
$('rank').onclick=e=>{const b=e.target.closest('button');if(b)sel(+b.dataset.i===S.sel?-1:+b.dataset.i)};
// profil garis
const smp=(y,t)=>{const[a,b]=S.P;return at(y,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)};
const plen=()=>Math.hypot((S.P[1][0]-S.P[0][0])*110.7,(S.P[1][1]-S.P[0][1])*110.6);
const prof=()=>{const s=$('prof'),w=s.clientWidth;if(!w)return;const L=30,R=w-4,B=250,T=10,n=90,x=t=>L+(R-L)*t,y=v=>B-(B-T)*v/200;
 s.innerHTML=[0,50,100,150,200].map(v=>`<path d="M${L} ${y(v)}H${R}" stroke="${v?'#e3e6e8':'#a3abb2'}"/><text x="${L-7}" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')+`<text class="k" x="${L}" y="274">A</text><text x="${(L+R)/2}" y="274" text-anchor="middle">${f0(plen())} km</text><text class="k" x="${R}" y="274" text-anchor="end">B</text>`+Y.map((k,i)=>{let d='',pen=0;for(let q=0;q<=n;q++){const v=smp(k,q/n);if(v==null){pen=0;continue}d+=(pen?'L':'M')+x(q/n).toFixed(1)+' '+y(v).toFixed(1);pen=1}return`<path d="${d}" fill="none" stroke="${YC[i]}" stroke-width="${i%2?2.5:1.8}" stroke-linejoin="round"${i===2?' stroke-dasharray="5 4"':''}/>`}).join('')+(S.hp!=null?`<path d="M${x(S.hp)} ${T}V${B}" stroke="#16191c"/>`:'');
 $('pread').innerHTML=`<div class="key" style="margin:0">${Y.map((k,i)=>`<span><i style="height:3px;width:16px;vertical-align:4px;background:${i===2?`repeating-linear-gradient(90deg,${YC[i]} 0 5px,#fff 5px 8px)`:YC[i]}"></i>${k}${S.hp!=null?` <b style="color:var(--ink)">${smp(k,S.hp)??'–'}</b>`:''}</span>`).join('')}</div>${S.hp!=null?`<p class="muted" style="font-size:14px;margin-top:6px">${f1(plen()*S.hp)} km dari A</p>`:''}`};
$('prof').onpointermove=e=>{const r=$('prof').getBoundingClientRect();S.hp=Math.max(0,Math.min(1,(e.clientX-r.left-30)/(r.width-34)));prof();paint()};
$('prof').onpointerleave=()=>{S.hp=null;prof();paint()};
const tab=t=>{S.tab=t;for(const k of['w','p']){$('p-'+k).hidden=k!==t;$('t-'+k).setAttribute('aria-selected',k===t)}if(t==='p'&&(S.mode==='four'||S.mode==='three')){S.mode='one';home();sync()}prof();paint();touch()};
$('t-w').onclick=()=>tab('w');$('t-p').onclick=()=>tab('p');
// interaksi peta
let ht;const touch=()=>{cv.style.touchAction=S.tab==='p'&&(S.mode==='one'||S.mode==='swipe')?'none':'pan-y'};
const pts=new Map();let grab=null,moved=0,pinch=0,mid=[0,0];
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{if(!D)return;cv.setPointerCapture(e.pointerId);const p=loc(e);pts.set(e.pointerId,p);moved=0;grab='pan';
 if(S.tab==='p'&&S.mode!=='four'&&S.mode!=='three')S.P.forEach((q,i)=>{const s=toS(...q,full());if(Math.hypot(s[0]-p[0],s[1]-p[1])<26)grab=i});
 if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
cv.onpointermove=e=>{if(!D)return;const p=loc(e),q=pts.get(e.pointerId);S.hover=toG(...p,vpAt(...p));
 if(q){const dx=p[0]-q[0],dy=p[1]-q[1];pts.set(e.pointerId,p);
  if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);n=[(a[0]+b[0])/2,(a[1]+b[1])/2];zoom(d/pinch,...n);const k=view.k*vpAt(...n).f;view.x-=(n[0]-mid[0])/k;view.y-=(n[1]-mid[1])/k;lim();mid=n;pinch=d;moved=99}
  else{moved+=Math.abs(dx)+Math.abs(dy);if(typeof grab==='number'){S.P[grab]=[Math.max(LO,Math.min(LO+1.199,S.hover[0])),Math.max(LA-1.099,Math.min(LA,S.hover[1]))];prof()}
   else if(moved>4){if(S.mode==='three')S.yaw+=dx*.008;else{const k=view.k*vpAt(...p).f;view.x-=dx/k;view.y-=dy/k;lim()}}paint()}}
 read()};
const up=e=>{if(!pts.delete(e.pointerId))return;if(e.type==='pointerup'&&moved<=4&&grab==='pan'&&S.mode!=='three'&&S.hover){const[lo,la]=S.hover;const v=at(2019,lo,la),m=v==null?-1:mask[Math.floor((LA-la)*100)*NX+Math.floor((lo-LO)*100)];sel(m===S.sel?-1:m);if(S.tab!=='w'&&m>=0)tab('w')}grab=null};
cv.onpointerup=up;cv.onpointercancel=up;cv.onpointerleave=()=>{if(!pts.size){S.hover=null;read()}};
cv.addEventListener('wheel',e=>{if(!D)return;if(!e.ctrlKey&&!e.metaKey){$('hint').classList.add('on');clearTimeout(ht);ht=setTimeout(()=>$('hint').classList.remove('on'),1200);return}e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),...loc(e))},{passive:false});
cv.onkeydown=e=>{const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(a){e.preventDefault();if(S.mode==='three')S.yaw+=a[0]*.1;else{view.x+=a[0]*50/view.k;view.y+=a[1]*50/view.k;lim()}paint()}else if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(1/1.3)};
$('zi').onclick=()=>zoom(1.4);$('zo').onclick=()=>zoom(1/1.4);$('zh').onclick=()=>{home();S.yaw=-.5;paint()};
const sw=$('sw'),setSw=v=>{S.sw=Math.max(.02,Math.min(.98,v));sw.style.left=S.sw*100+'%';sw.setAttribute('aria-valuenow',Math.round(S.sw*100));paint()};
sw.onpointerdown=e=>sw.setPointerCapture(e.pointerId);sw.onpointermove=e=>{if(sw.hasPointerCapture(e.pointerId))setSw(loc(e)[0]/W)};
sw.onkeydown=e=>{const d={ArrowLeft:-.03,ArrowRight:.03}[e.key];if(d){e.preventDefault();setSw(S.sw+d)}};
for(const i of['l-no2','l-adm','l-lab','l-thr'])$(i).onchange=paint;
$('op').oninput=e=>{$('o-op').textContent=e.target.value+'%';paint()};
$('thr').oninput=e=>{$('o-thr').textContent=e.target.value+' µmol/m²';$('l-thr').checked=true;info();paint()};
$('pal').onchange=()=>{legend();paint()};
document.addEventListener('pointerdown',e=>{if(!$('ly').contains(e.target))$('ly').open=false});$('ly').onkeydown=e=>{if(e.key==='Escape'){$('ly').open=false;$('ly').firstElementChild.focus()}};
// analisis
const tip=(e,h)=>{const t=$('tip');t.hidden=!h;if(!h)return;t.innerHTML=h;const w=t.offsetWidth,q=t.offsetHeight;t.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+14))+'px';t.style.top=(e.clientY+q+22>innerHeight?e.clientY-q-12:e.clientY+16)+'px'};
const hov=(el,f)=>{el.onpointermove=e=>{const g=e.target.closest('[data-i]');tip(e,g&&f(+g.dataset.i))};el.onpointerleave=()=>tip()};
const area=y=>{let a=0,b=0;D.no2[y].forEach((v,k)=>{if(mask[k]>=0)v>=150?b++:v>=100&&a++});return[a*CELL,b*CELL]};
const bars=()=>{const s=$('ar'),w=s.clientWidth;if(!w)return;const A=Y.map(area),B=276,T=26,mx=2300,h=v=>(B-T)*v/mx,st=w/4,bw=Math.min(72,st*.6);
 s.innerHTML=`<path d="M0 ${B}H${w}" stroke="#a3abb2"/>`+Y.map((y,i)=>{const[a,b]=A[i],x=st*i+(st-bw)/2,hb=h(b),ha=h(a);return`<g data-i="${i}"><rect x="${st*i}" y="0" width="${st}" height="${B}" fill="transparent"/><g class="b" style="animation-delay:${i*60}ms">${b?`<rect x="${x}" y="${B-hb}" width="${bw}" height="${hb}" fill="var(--red)"/>`:''}<path d="M${x} ${B-hb-(b?2:0)}v${-ha+4}q0-4 4-4h${bw-8}q4 0 4 4v${ha-4}z" fill="var(--rose)"/></g><text class="k" x="${x+bw/2}" y="${B-hb-ha-11}" text-anchor="middle" style="font-size:17px">${f0(a+b)}</text><text x="${x+bw/2}" y="${B+24}" text-anchor="middle">${y}</text></g>`}).join('');
 hov(s,i=>`<b>${Y[i]}</b><br>100–150: ${f0(A[i][0])} km²<br>Di atas 150: ${f0(A[i][1])} km²`)};
const dumb=()=>{const s=$('db'),w=s.clientWidth;if(!w)return;const L=w<460?122:140,R=w-34,T=2,rh=21,x=v=>L+(R-L)*v/200,P=D.regions.map((r,i)=>({i,n:r.n,v:Y.map(y=>zone(y,i).m)})).sort((a,b)=>b.v[3]-a.v[3]),B=T+rh*13;
 s.innerHTML=[0,50,100,150,200].map(v=>`<path d="M${x(v)} ${T}V${B}" stroke="#e3e6e8"/><text x="${x(v)}" y="${B+22}" text-anchor="middle">${v}</text>`).join('')+P.map((p,k)=>{const y=T+rh*k+rh/2,a=x(p.v[1]),b=x(p.v[3]);return`<g data-i="${p.i}"${p.i===S.sel?' class="on"':''}><rect x="0" y="${y-rh/2}" width="${w}" height="${rh}" rx="6" fill="transparent" style="mix-blend-mode:multiply"/><text x="8" y="${y+5}" style="fill:var(--ink)">${p.n}</text><g class="m" style="animation-delay:${k*25}ms"><path d="M${a} ${y}H${b}" stroke="#ddd3c0" stroke-width="3"/><circle cx="${a}" cy="${y}" r="5" fill="var(--blue)"/><circle cx="${b}" cy="${y}" r="5" fill="var(--red)"/><text x="${a-11}" y="${y+5}" text-anchor="end">${f0(p.v[1])}</text><text class="k" x="${b+11}" y="${y+5}">${f0(p.v[3])}</text></g></g>`}).join('');
 hov(s,i=>{const p=P.find(p=>p.i===i);return`<b>${p.n}</b><br>${Y.map((y,k)=>`${y}: ${f0(p.v[k])}`).join('<br>')}`})};
$('db').onclick=e=>{const g=e.target.closest('[data-i]');if(g){const i=+g.dataset.i,n=i!==S.sel;sel(n?i:-1);if(n){tab('w');$('app').scrollIntoView({block:'center'})}}};
const story=()=>{const z=Y.map(y=>zone(y,-1).m),m=z.map(f0),[a,b]=area(2026),t=D.regions.map((r,i)=>[r.n,zone(2026,i).m]).sort((p,q)=>q[1]-p[1])[0];
 $('sum').textContent=`Rata-rata Jabodetabek turun dari ${m[0]} ke ${m[1]} µmol/m² saat pandemi, lalu mencapai ${m[3]} pada 2026.`;
 $('kpi').innerHTML=[['Rata-rata 2026',m[3],'µmol/m²'],['Kenaikan sejak 2020','+'+f0((z[3]/z[1]-1)*100)+'%',`dari ${m[1]}`],['Area di atas 100 µmol/m²',f0(a+b),'km² pada 2026'],['Wilayah tertinggi 2026',f0(t[1]),t[0]]].map(([l,v,u])=>`<div class="card"><dt>${l}</dt><dd>${v} <small>${u}</small></dd></div>`).join('')};
// gerak saat digulir dan penanda menu
const motion=()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver'in window),R=[...document.querySelectorAll('.rv')];
 if(calm)R.forEach(e=>e.classList.remove('rv'));
 else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');const c=[...e.target.querySelectorAll('svg.ch,.bs')];c.forEach(x=>x.classList.add('go'));setTimeout(()=>{e.target.classList.remove('rv','in');c.forEach(x=>x.classList.remove('go'))},1500)}),{rootMargin:'0px 0px -8% 0px'});R.forEach(e=>io.observe(e))}
 const L=[...document.querySelectorAll('nav a')],T=L.map(a=>document.querySelector(a.hash));
 const spy=()=>{let k=0;T.forEach((t,i)=>{if(t.getBoundingClientRect().top<innerHeight*.4)k=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k=T.length-1;L.forEach((a,i)=>{if((i===k)===a.hasAttribute('aria-current'))return;if(i===k){a.setAttribute('aria-current','true');const n=a.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollTo({left:a.offsetLeft-n.offsetLeft-40})}else a.removeAttribute('aria-current')})};
 addEventListener('scroll',spy,{passive:true});spy()};
// langkah per pembaca
const IC={bus:'M5 4h14v12H5zM5 10h14M8 16v3M16 16v3M8.5 13h.01M15.5 13h.01',walk:'M13 4.5a1 1 0 1 0 .01 0M10 21l2-6-2-3 1-4 3 2 2 1M12 15l3 6M9 9l-2 3',ev:'M4 15v-3l2-5h9l3 5v3zM7 18a1.5 1.5 0 1 0 .01 0M15 18a1.5 1.5 0 1 0 .01 0M11 8l-1.5 3h3L11 14',zone:'M12 21s6-5.5 6-10a6 6 0 1 0-12 0c0 4.500 6 10 6 10zM12 9a2 2 0 1 0 .01 0',truck:'M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 1 0 .01 0M17 19a1.5 1.500 0 1 0 .01 0',fab:'M4 20V10l5 3v-3l5 3V5h4v15zM8 17h.01M12 17h.01M16 17h.01',bolt:'M13 3L6 13h5l-1 8 7-10h-5z',clock:'M12 4a8 8 0 1 0 .01 0M12 8v4l3 2',eye:'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 10a2 2 0 1 0 .01 0',sat:'M4 6h16v12H4zM4 14l4-4 4 4 3-3 5 5',wind:'M3 9h11a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7',car:'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2'};
const ST=[['Warga',[['bus','Naik angkutan umum','KRL, MRT, LRT, atau Transjakarta.'],['walk','Kurangi kendaraan pribadi','Jalan kaki, bersepeda, atau berbagi tumpangan.'],['ev','Beralih ke listrik','Saat waktunya ganti kendaraan.','kom','Alexander, 2023']]],
['Pemerintah',[['zone','Perluas zona rendah emisi','Mulai dari area paling merah.','itdp','ITDP Indonesia, 2024'],['bus','Tambah bus listrik','Jangkau sampai kota penyangga.','kom','Alexander, 2023'],['truck','Dahulukan truk','Penyumbang NOx terbesar di jalan.','kom2','Kompas.com, 2024']]],
['Industri',[['fab','Kendalikan emisi pabrik','Pantau cerobong secara rutin.'],['truck','Uji emisi armada','Ganti bertahap ke yang lebih bersih.'],['bolt','Pilih listrik bersih','PLTU batu bara juga menghasilkan NO₂.','gre','Greenpeace Indonesia, 2021']]],
['Kampus',[['bus','Sediakan antar-jemput','Satu bus menggantikan banyak motor.'],['clock','Geser jam masuk','Hindari puncak kemacetan.'],['eye','Pantau bersama','Bandingkan peta dengan stasiun terdekat.']]],
['Peneliti',[['sat','Samakan versi data','Versi baru membaca NO₂ lebih tinggi.','gef','van Geffen dkk., 2022'],['wind','Tambahkan data cuaca','Angin dan hujan mengubah kadar NO₂.'],['car','Tambahkan data mobilitas','Uji kaitannya dengan lalu lintas.']]]];
$('lt').innerHTML=ST.map(([n],i)=>`<button role="tab" id="lt${i}" aria-controls="lb">${n}</button>`).join('');
const step=(k,f)=>{[...$('lt').children].forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1;if(f&&i===k)b.focus()});$('lb').setAttribute('aria-labelledby','lt'+k);
 $('lb').innerHTML=ST[k][1].map(([ic,t,d,id,c])=>`<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[ic]}"/></svg><h3>${t}</h3><p>${d}${id?` <a class="ct" href="#d-${id}">(${c})</a>`:''}</p></div>`).join('')};
$('lt').onclick=e=>{const b=e.target.closest('button');if(b)step([...$('lt').children].indexOf(b))};
$('lt').onkeydown=e=>{const d={ArrowLeft:4,ArrowRight:1}[e.key];if(d){e.preventDefault();step(([...$('lt').children].indexOf(document.activeElement)+d)%5,1)}};
step(0);
motion();
const size=()=>{const r=$('map').getBoundingClientRect(),d=devicePixelRatio||1;if(r.width===W&&r.height===H)return;const was=view&&view.k/base;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;if(!view||Math.abs(was-1)<.01)home();else base=Math.min(W/1.26,H/1.16);paint()};
fetch('data.json').then(r=>r.json()).then(d=>{D=d;for(const y of Y)D.no2[y]=D.no2[y].flat();mask=D.mask.flat();
 paths=D.regions.map(r=>mkPath(r.r));oth=mkPath(D.other);
 size();$('load').hidden=true;story();size();sync();bars();dumb();
 const ro=new ResizeObserver(()=>{size();prof();bars();dumb()});ro.observe($('map'));ro.observe($('ar'));
 document.fonts?.load('700 13px Hanken').then(paint)}).catch(()=>$('load').textContent='Peta gagal dimuat. Periksa koneksi, lalu muat ulang halaman.');
}
