/* cephe.js — Ölçekli cephe, iç detay ve L plan çizimi.
   Bağımlılıklar: Kapak (kapak.js) ve ana sayfadaki ROOMS, S, C, $, num, esc, dl */
const TCOL={'Çimstone':'#e7e5e4','Granit':'#44403c','Mermerit':'#d6d3d1','Lambri/Tezgah':'#a16207'};
function layout(room){
 const all=ROOMS[room][1].concat(S.extra[room]||[]).map(m=>{const k=m.k,v=s=>num(k+s),device=room==='mutfak'?($(k+'-device')?.value||(m.ank?'oven':m.fridge?'fridge':'cabinet')):'cabinet',fr=device==='fridge',dw=device==='dishwasher',an=device==='oven',nis=fr?v('-nis'):0,boy=v('-boy');
  return{k,name:m.x?($(k+'-title')?.value||m.n):m.n,en:v('-en'),boy,der:v('-der'),kp:Math.round(v('-kapak')),ra:Math.round(v('-raf-adet')),aski:v('-aski'),glass:m.glass&&$(k+'-cam')?.checked,up:room==='mutfak'&&device==='cabinet'&&(m.x?!!m.up:k.startsWith('m-ust')),alt:!!m.alt,ba:!!m.ba,fridge:fr,dishwasher:dw,nis,ank:an,firin:an?v('-firin'):0,acek:an?Math.round(v('-acek')):0,acekh:an?20:0,tot:boy+nis,tall:!!(an||fr||dw||boy>100)}}).filter(x=>x.en>0&&x.boy>0);
 const lower=all.filter(x=>!x.up),upper=all.filter(x=>x.up),isL=room==='mutfak'&&$('m-plan')?.value==='L';
 const nB=(l,n)=>isL?Math.max(0,Math.min(Math.round(n)||0,l.length-1)):0,bl=nB(lower,num('m-l-alt')),bu=nB(upper,num('m-l-ust'));
 const lA=lower.slice(0,lower.length-bl),lB=lower.slice(lower.length-bl),uA=upper.slice(0,upper.length-bu),uB=upper.slice(upper.length-bu);
 const refH=Math.max(0,...lower.filter(x=>!x.tall).map(x=>x.boy));
 const dp=room==='mutfak'?'m-cek':room==='kahve'?'k-cek':'',da=Math.round(num(dp+'-adet')),de=num(dp+'-en'),db=num(dp+'-boy');
 if(dp&&da&&de&&db){const i=lA.findIndex(x=>x.tall),bh=Math.max(da*db,refH);lA.splice(i<0?lA.length:i,0,{drawer:1,name:'Çekmece',en:de,boy:bh,tot:bh,der:60,dn:da,kp:0,ra:0,k:'cek'})}
 return{lA,lB,uA,uB,isL,refH};}
function facadeSvg(room,o={}){
 const model=o.model||$('f-model')?.value||'Düz',kulp=o.kulp||$('f-kulp')?.value||'Çubuk',renk=o.renk||$('f-renk')?.value;
 const sl=['vestiyer','gardirop'].includes(room)&&$('tip-'+room)?.value==='Sürgülü',{lA,lB,uA,uB,refH}=layout(room);
 if(!(lA.length+lB.length+uA.length+uB.length))return '';
 const sum=l=>l.reduce((a,x)=>a+x.en,0),wA=Math.max(sum(lA),sum(uA)),wB=Math.max(sum(lB),sum(uB)),two=wB>0,gap=two?34:0;
 const lowH=Math.max(0,...lA.concat(lB).map(x=>x.tot)),ups=uA.concat(uB),upTop=ups.length?140+Math.max(...ups.map(x=>x.boy)):0,H=Math.max(lowH,upTop);
 const VW=720,VH=o.small?300:400,pL=44,pR=16,pT=40,pB=48,s=Math.min((VW-pL-pR-gap)/(wA+wB),(VH-pT-pB)/H),fy=VH-pB,Y=c=>fy-c*s;
 const st=Kapak.style(C.kapak,renk),pid=`k${room}${o.small?1:0}`,f1=n=>+n.toFixed(1),PC='#c9b38a';
 const R=(x,y,w,h,fl,sk='none',ex='')=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fl}" stroke="${sk}" ${ex}/>`;
 const T=(x,y,t,sz,c,wt=400,an='middle')=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${an}" font-size="${sz}" font-weight="${wt}" fill="${c}">${t}</text>`;
 const D=(x,y,w,h,e)=>Kapak.door(x,y,w,h,{id:pid,st,model,kulp,s,...e});
 const doors=(m,x,y,w,h,up,mid,kp)=>{let q='';const dw=w/kp;for(let i=0;i<kp;i++)q+=D(x+i*dw+1,y+1,dw-2,h-2,{glass:m.glass,side:(kp===1||i<kp/2)?'r':'l',pos:mid?'mid':up?'bot':'top'});return q};
 let g=T(pL,15,`${esc(ROOMS[room][0])} • ${esc(C.kapak)} • ${esc(model)}${sl?' • Sürgülü':''}${o.detail?' • İç Detay':''}`,11,'#334155',700,'start')+`<line x1="${pL-4}" y1="${fy}" x2="${VW-pR}" y2="${fy}" stroke="#94a3b8" stroke-width="2"/>`;
 const det=(m,x,y,w,h)=>{const t=Math.max(1.6,C.panel*s),bz=m.ba?10*s:0,ku=(m.alt&&room==='mutfak')?10*s:0,bh=h-bz;
  let q=R(x,y,w,h,'#f8fafc','#475569','stroke-width="1.2"')+R(x,y,t,bh,PC)+R(x+w-t,y,t,bh,PC)+R(x,y+bh-t,w,t,PC)+(ku?R(x+t,y,w-2*t,ku,PC):R(x,y,w,t,PC));
  if(bz)q+=R(x+t,y+bh,w-2*t,bz,'#a8957a');
  const top=y+(ku||t),bot=y+bh-t,ih=bot-top;let sx=x+t,sw=w-2*t;
  if(m.aski>0&&m.aski*s<w-4*t){const aw=m.aski*s,ry=top+Math.min(ih*.1,8*s)+2;q+=R(x+t+aw,top,t,ih,PC)+`<line x1="${f1(x+t+2)}" y1="${f1(ry)}" x2="${f1(x+t+aw-2)}" y2="${f1(ry)}" stroke="#64748b" stroke-width="3"/>`;
   for(let i=0;i<Math.max(2,Math.floor(aw/16));i++){const cx=x+t+8+i*16;if(cx>x+t+aw-6)break;q+=`<path d="M${f1(cx)} ${f1(ry+1)}l-6 10h12z" fill="#94a3b8" opacity=".8"/>`}
   q+=T(x+t+aw/2,bot-4,`askı ${f1(m.aski)}`,8,'#64748b');sx=x+2*t+aw;sw=w-3*t-aw}
  const gapCm=(ih/s-m.ra*C.panel)/(m.ra+1);for(let i=1;i<=m.ra;i++)q+=R(sx,top+ih*i/(m.ra+1)-t/2,sw,t,PC);
  if(sw>34&&ih/(m.ra+1)>14&&!m.ank)for(let i=0;i<=m.ra;i++)q+=T(sx+sw/2,top+ih*(i+.5)/(m.ra+1)+3,f1(gapCm),9,'#0369a1',700);
  return q};
 const fridge=(x,y,w,h,dash)=>{const fh=h*.68;return R(x+1,y,w-2,h,'#d4d8de',dash?'#64748b':'#6b7280',dash?'stroke-dasharray="4 3"':'rx="2"')+R(x+3,y+3,w-6,fh-4,'#e5e7eb','#9ca3af')+R(x+3,y+fh+1,w-6,h-fh-4,'#e5e7eb','#9ca3af')+R(x+w-10,y+fh*.3,2.6,fh*.35,'#475569')+R(x+w-10,y+fh+8,2.6,Math.max(8,(h-fh)*.35),'#475569')+T(x+w/2,y+fh/2,'Buzdolabı',9,'#64748b',700)};
 const dishwasher=(x,y,w,h)=>R(x+1,y+1,w-2,h-2,'#cbd5e1','#475569','rx="2"')+R(x+3,y+3,w-6,Math.max(5,h*.13),'#64748b','#475569','rx="1"')+R(x+5,y+h*.23,w-10,h*.68,'#e2e8f0','#94a3b8','rx="2"')+R(x+w*.34,y+h*.16,w*.32,2,'#334155')+T(x+w/2,y+h*.58,'Bulaşık',Math.max(7,Math.min(10,w*.12)),'#475569',700);
 const ank=(m,x,y,w,h)=>{const dh=m.acek*m.acekh*s,fh=m.firin*s,th=h-dh-fh,fy2=y+th;let q='';
  if(th>6)q+=doors(m,x,y,w,th,false,false,m.kp||1);
  if(fh>6)q+=R(x+2,fy2+1,w-4,fh-2,'#374151','#111827','rx="2"')+R(x+5,fy2+4,w-10,Math.max(3,fh*.16),'#111827')+R(x+6,fy2+fh*.3,w-12,fh*.55,'#0b1220','#475569','rx="2"')+`<path d="M${f1(x+8)} ${f1(fy2+fh*.85)}L${f1(x+w*.5)} ${f1(fy2+fh*.3)}L${f1(x+w*.7)} ${f1(fy2+fh*.3)}L${f1(x+w*.3)} ${f1(fy2+fh*.85)}Z" fill="#fff" opacity=".14"/><line x1="${f1(x+w*.2)}" y1="${f1(fy2+fh*.24)}" x2="${f1(x+w*.8)}" y2="${f1(fy2+fh*.24)}" stroke="#d1d5db" stroke-width="2.5" stroke-linecap="round"/>`+T(x+w/2,fy2+fh*.62,'Fırın',8,'#94a3b8',700);
  for(let i=0;i<m.acek;i++)q+=D(x+1,fy2+fh+i*m.acekh*s+1,w-2,m.acekh*s-2,{hor:1});return q};
 const ankDet=(m,x,y,w,h)=>{const t=Math.max(1.6,C.panel*s),dh=m.acek*m.acekh*s,fh=m.firin*s,th=h-dh-fh,fy2=y+th;
  let q=R(x+t,fy2-t/2,w-2*t,t,PC)+R(x+t,fy2+fh-t/2,w-2*t,t,PC)+R(x+t+2,fy2+t,w-2*t-4,Math.max(2,fh-2*t),'#e5e7eb','#6b7280','stroke-dasharray="4 3"')+T(x+w/2,fy2+fh/2+3,`Fırın nişi ${f1(m.firin)}`,8,'#475569',700);
  for(let i=0;i<m.acek;i++)q+=R(x+t+2,fy2+fh+i*m.acekh*s+2,w-2*t-4,m.acekh*s-4,'#f8fafc','#64748b','stroke-dasharray="4 3"');
  for(let i=1;i<=m.ra;i++)q+=R(x+t,y+th*i/(m.ra+1)-t/2,w-2*t,t,PC);return q};
 const row=(list,base,up,x0)=>{let x=x0;list.forEach(m=>{const w=m.en*s,h=m.boy*s,y=Y(base+(m.fridge?m.nis:0)+m.boy);
  if(m.fridge)g+=fridge(x,Y(m.nis),w,m.nis*s,o.detail);
  if(m.dishwasher){g+=dishwasher(x,y,w,h);}
  else if(o.detail&&!m.drawer){g+=det(m.ank?{...m,ra:0}:m,x,y,w,h);if(m.ank)g+=ankDet(m,x,y,w,h)}
  else{g+=R(x,y,w,h,'#e2e8f0','#475569','stroke-width="1.2"');
   if(m.drawer){const hh=h/m.dn;for(let i=0;i<m.dn;i++)g+=o.detail?R(x+1,y+i*hh+1,w-2,hh-2,'#f8fafc','#64748b','stroke-dasharray="4 3"'):D(x+1,y+i*hh+1,w-2,hh-2,{hor:1})}
   else if(m.ank)g+=ank(m,x,y,w,h);
   else if(m.kp>0){g+=doors(m,x,y,w,h,up,m.tall,m.kp);if(o.xray&&m.ra>0)for(let i=1;i<=m.ra;i++){const ry=y+h*i/(m.ra+1);g+=`<line x1="${f1(x+2)}" y1="${f1(ry)}" x2="${f1(x+w-2)}" y2="${f1(ry)}" stroke="#0ea5e9" stroke-width="1.5" stroke-dasharray="4 3"/>`}}
   else if(m.ra>0)for(let i=1;i<=m.ra;i++){const ry=y+h*i/(m.ra+1);g+=`<line x1="${f1(x+1)}" y1="${f1(ry)}" x2="${f1(x+w-1)}" y2="${f1(ry)}" stroke="#475569" stroke-width="3"/>`}}
  if(up)g+=T(x+w/2,y-4,f1(m.en),10,'#475569');
  else{g+=T(x+w/2,fy+13,f1(m.en),10,'#334155',700);if(w>50)g+=T(x+w/2,fy+25,esc(m.name.length>13?m.name.slice(0,12)+'…':m.name),9,'#64748b')}
  x+=w})};
 const wall=(lo,up,x0,title)=>{row(lo,0,0,x0);row(up,140,1,x0);
  if(room==='mutfak'){let xx=x0,run=null;const segs=[];lo.forEach(m=>{const w=m.en*s;if(!m.tall){if(run)run.w+=w;else run={x:xx,w}}else if(run){segs.push(run);run=null}xx+=w});if(run)segs.push(run);
   segs.forEach(r=>g+=R(r.x-2,Y(refH+3),r.w+4,3*s,TCOL[$('cfg-tez')?.value]||'#e7e5e4','#78716c'))}
  g+=T(x0+sum(lo)*s/2,fy+39,`${title}Toplam ${f1(sum(lo))} cm${x0===pL?' • Yükseklik '+f1(lowH)+' cm':''}`,10,'#0f172a',700);
  if(two)g+=T(x0+2,31,title.trim(),9,'#6366f1',700,'start')};
 wall(lA,uA,pL,two?'A: ':'');
 if(two){const xB=pL+wA*s+gap;g+=`<line x1="${f1(xB-gap/2)}" y1="34" x2="${f1(xB-gap/2)}" y2="${fy}" stroke="#6366f1" stroke-dasharray="5 4"/>`+T(xB-gap/2,fy+12,'KÖŞE',8,'#6366f1',700);wall(lB,uB,xB,'B: ')}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}" font-family="sans-serif" class="w-full h-auto rounded-xl border">${Kapak.defs(pid,st)}<rect width="${VW}" height="${VH}" fill="#f1f5f9"/>${g}</svg>`}
function planSvg(){
 if($('m-plan')?.value!=='L')return '';
 const {lA,lB,uA,uB}=layout('mutfak');if(!(lA.length||lB.length||uA.length||uB.length))return '';
 const D=Math.max(60,...lA.concat(lB).map(x=>x.der||0)),lenA=lA.reduce((a,x)=>a+x.en,0),lenB=lB.reduce((a,x)=>a+x.en,0),Wp=Math.max(lenA,D),Hp=D+lenB;
 const VW=360,VH=Math.min(300,Math.max(150,Math.round(Hp*Math.min(300/Wp,250/Hp))+60)),s=Math.min((VW-40)/Wp,(VH-56)/Hp),ox=20,oy=36,f1=n=>+n.toFixed(1);
 let g=`<text x="${ox}" y="16" font-size="11" font-weight="700" fill="#334155">Mutfak planı (üstten) • A: ${f1(lenA)} cm • B: ${f1(lenB)} cm</text>`;
 let x=0;lA.forEach(m=>{const d=m.der||D;g+=`<rect x="${f1(ox+x*s)}" y="${oy}" width="${f1(m.en*s)}" height="${f1(d*s)}" fill="#e2e8f0" stroke="#475569"/>`+(m.en*s>22?`<text x="${f1(ox+(x+m.en/2)*s)}" y="${f1(oy+d*s/2+3)}" text-anchor="middle" font-size="9" fill="#334155">${f1(m.en)}</text>`:'');x+=m.en});
 let y=D;lB.forEach(m=>{const d=m.der||D;g+=`<rect x="${f1(ox+(Wp-d)*s)}" y="${f1(oy+y*s)}" width="${f1(d*s)}" height="${f1(m.en*s)}" fill="#e2e8f0" stroke="#475569"/>`+(m.en*s>14?`<text x="${f1(ox+(Wp-d/2)*s)}" y="${f1(oy+(y+m.en/2)*s+3)}" text-anchor="middle" font-size="9" fill="#334155">${f1(m.en)}</text>`:'');y+=m.en});
 x=0;uA.forEach(m=>{g+=`<rect x="${f1(ox+x*s)}" y="${oy}" width="${f1(m.en*s)}" height="${f1(33*s)}" fill="none" stroke="#6366f1" stroke-dasharray="4 3" stroke-width="1.5"/>`;x+=m.en});
 y=D;uB.forEach(m=>{g+=`<rect x="${f1(ox+(Wp-33)*s)}" y="${f1(oy+y*s)}" width="${f1(33*s)}" height="${f1(m.en*s)}" fill="none" stroke="#6366f1" stroke-dasharray="4 3" stroke-width="1.5"/>`;y+=m.en});
 g+=`<text x="${ox}" y="${VH-8}" font-size="9" fill="#6366f1">- - üst dolap (33 cm)</text><text x="${VW-ox}" y="${VH-8}" text-anchor="end" font-size="9" fill="#64748b">A duvarı üstte, B duvarı sağda</text>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="0 0 ${VW} ${VH}" font-family="sans-serif" class="w-full max-w-md h-auto rounded-xl border mt-2"><rect width="${VW}" height="${VH}" fill="#f1f5f9"/>${g}</svg>`}
function renderFace(){const r=$('f-room').value,svg=facadeSvg(r,{detail:$('f-view').value==='detail',xray:$('f-int').checked});
 $('face-svg').innerHTML=(svg||'<div class="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl">Bu bölüm için en, boy ve kapak ölçüsü girin; çizim otomatik oluşur.</div>')+(r==='mutfak'?planSvg():'')}
function faceDl(png){const svg=$('face-svg').querySelector('svg');if(!svg){alert('Önce ölçü girin.');return}
 const xml=new XMLSerializer().serializeToString(svg),n='cephe-'+$('f-room').value;
 if(!png){dl(n+'.svg',xml,'image/svg+xml');return}
 const vb=svg.viewBox.baseVal,img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=vb.width*2;c.height=vb.height*2;c.getContext('2d').drawImage(img,0,0,c.width,c.height);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=n+'.png';a.click()};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)}