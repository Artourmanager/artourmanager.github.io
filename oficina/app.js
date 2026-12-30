{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const EQUIPO=[];
/* ---------- Maqueta 3D ---------- */
const escena=(()=>{
 const T=window.THREE;if(!T)return {monta(){},retrato(){return ''},color(){return '#0b5d63'}};
 const oscuro=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
 let R,sc,mundo,filas=[],sol,cielo,env,cam,persp,orto,vista='3d',W=14,D=12,az=.38,el=.76,zoom=1,foco=null,zonas=[],rots=[],manos=[],marcas=[],ultimo=null,night=null;
 const caja3=()=>$('plan'),AL=3.1;
 const mc={},mat=(c,r=.8,m=0,x={})=>mc[c+r+m+JSON.stringify(x)]||(mc[c+r+m+JSON.stringify(x)]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x}));
 /* Texturas dibujadas: roble y hormigón */
 const lienzo=(f,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=1024;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 let sem=7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;
 const roble=(tono,n)=>g=>{const h=1024/n;for(let i=0;i<n;i++){let x=-rnd()*500;while(x<1024){const w=420+rnd()*260,l=tono+rnd()*9-4;g.fillStyle=`hsl(${22+rnd()*5} ${30+rnd()*8}% ${l}%)`;g.fillRect(x,i*h,w,h);for(let k=0;k<26;k++){g.strokeStyle=`hsla(18 36% ${l-12}% / ${.05+rnd()*.12})`;g.lineWidth=.6+rnd()*1.4;const y=i*h+rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y+rnd()*8-4,x+w*.6,y+rnd()*8-4,x+w,y);g.save();g.beginPath();g.rect(x,i*h,w,h);g.clip();g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+w*.3,y+rnd()*8-4,x+w*.6,y+rnd()*8-4,x+w,y);g.stroke();g.restore()}g.fillStyle='rgba(50,34,20,.4)';g.fillRect(x,i*h,1.500,h);x+=w}g.fillStyle='rgba(50,34,20,.4)';g.fillRect(0,i*h,1024,1.500)}};
 const hormigon=g=>{g.fillStyle='#b6b8bb';g.fillRect(0,0,1024,1024);for(let i=0;i<900;i++){const r=20+rnd()*90;g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'70,70,66'},${rnd()*.022})`;g.beginPath();g.arc(rnd()*1024,rnd()*1024,r,0,7);g.fill()}for(let i=0;i<5000;i++){g.fillStyle=`rgba(60,60,56,${rnd()*.14})`;g.fillRect(rnd()*1024,rnd()*1024,1.500,1.500)}g.strokeStyle='rgba(70,70,66,.35)';g.lineWidth=2;g.strokeRect(0,0,1024,1024);[[90,90],[934,90],[90,934],[934,934]].forEach(p=>{g.fillStyle='rgba(60,60,56,.4)';g.beginPath();g.arc(p[0],p[1],7,0,7);g.fill()})};
 const piedra=g=>{g.fillStyle='#a3a6aa';g.fillRect(0,0,1024,1024);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const l=62+rnd()*4;g.fillStyle=`hsl(214 4% ${l}%)`;g.fillRect(i*512,j*512,512,512);g.save();g.beginPath();g.rect(i*512,j*512,512,512);g.clip();for(let k=0;k<34;k++){g.strokeStyle=`hsla(214 ${3+rnd()*7}% ${rnd()>.5?78:46}% / ${.04+rnd()*.12})`;g.lineWidth=1+rnd()*9;let x=i*512+rnd()*512,y=j*512-20;g.beginPath();g.moveTo(x,y);while(y<j*512+540){x+=rnd()*70-32;y+=30+rnd()*50;g.lineTo(x,y)}g.stroke()}g.restore()}g.strokeStyle='rgba(48,52,58,.5)';g.lineWidth=2.5;for(let i=0;i<3;i++){g.beginPath();g.moveTo(i*512,0);g.lineTo(i*512,1024);g.moveTo(0,i*512);g.lineTo(1024,i*512);g.stroke()}};
 let mSuelo,mRoble,mHorm,mNogal,mPiedra;const NEG='#1f1d1b',laton=()=>mat('#b4b9bf',.32,.95),negro=()=>mat(NEG,.45,.6);
 const mesh=(g,geo,m,x=0,y=0,z=0,s=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=!!s;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z,s=1)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y+h/2,z,s);
 const cil=(g,r1,r2,h,m,x,y,z,n=24)=>mesh(g,new T.CylinderGeometry(r1,r2,h,n),m,x,y+h/2,z);
 const V=a=>new T.Vector3(...a);
 function miembro(g,a,b,ra,rb,m){const A=V(a),B=V(b),d=B.clone().sub(A),o=mesh(g,new T.CylinderGeometry(rb,ra,d.length(),14),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());mesh(g,new T.SphereGeometry(ra,14,10),m,...a);mesh(g,new T.SphereGeometry(rb,14,10),m,...b)}
 /* Persona mirando hacia +z. La cabeza va un poco más grande para que se reconozca de lejos. */
 function persona(L,pose,ac='#0b5d63'){const g=new T.Group(),u=new T.Group(),anda=pose==='anda',sit=pose!=='pie'&&!anda,an=[],piv=(y,k)=>{const a=new T.Group(),b=new T.Group();a.position.y=y;b.position.y=-y;a.add(b);g.add(a);an.push([a,k]);return b};g.userData.an=an;g.add(u);const y0=sit?-.42:0;u.position.y=y0;
  const ropa=mat(L.top,.88),cam2=mat(L.shirt,.85),piel=mat(L.skin,.58),pelo=mat(L.hair,.7),pant=mat(L.legs,.9),zap=mat('#241f1c',.45),osc=mat('#1b1d1f',.4),bl=mat('#f7f5f0',.35);
  const pts=a=>new T.SplineCurve(a.map(p=>new T.Vector2(...p))).getPoints(28),dos=(c)=>mat(c,.88,0,{side:T.DoubleSide});
  const perf=[[.150,.86],[.158,.93],[.140,1.08],[.154,1.2],[.178,1.32],[.180,1.38],[.142,1.445],[.064,1.485],[.052,1.500]];
  const torso=mesh(u,new T.LatheGeometry(pts(perf),32),L.blazer?cam2:ropa);torso.scale.z=.66;
  if(L.blazer){const j=mesh(u,new T.LatheGeometry(pts([...perf.slice(0,7),[.100,1.470]].map(p=>[p[0]+.013,p[1]-(p[1]<.9?.05:0)])),40,.34,6.283-.68),dos(L.top));j.scale.z=.7;
   [-1,1].forEach(i=>{const l=bx(u,.036,.25,.010,ropa,i*.064,1.200,.1235);l.rotation.z=i*-.20;l.rotation.x=-.04;const k=bx(u,.05,.035,.03,cam2,i*.030,1.462,.043);k.rotation.z=i*.5});
   mesh(u,new T.SphereGeometry(.008,8,8),osc,.052,1.08,.108)}
  else if(L.hood){const h=mesh(u,new T.TorusGeometry(.092,.036,12,28),ropa,0,1.462,-.030);h.rotation.x=1.25;h.scale.set(1.05,1,1);[-1,1].forEach(i=>cil(u,.0035,.0035,.12,bl,i*.03,1.31,.121,8));bx(u,.17,.09,.02,ropa,0,1.0,.093)}
  else if(L.roll)cil(u,.058,.064,.075,ropa,0,1.462,.004);
  else{const c=mesh(u,new T.TorusGeometry(.056,.013,10,28),ropa,0,1.487,.004);c.rotation.x=1.571}
  if(L.apron){const a=mat(L.apron,.9);const d=mesh(u,new T.LatheGeometry(pts(perf.slice(0,5).map(p=>[p[0]+.010,p[1]-(p[1]<.9?.12:0)])),20,-.85,1.7),dos(L.apron));d.scale.z=.70;[-1,1].forEach(i=>{miembro(u,[i*.085,1.30,.119],[i*.074,1.405,.113],.009,.009,a);miembro(u,[i*.074,1.405,.113],[i*.068,1.468,.040],.009,.009,a)})}
  if(L.tie){const c=mat(L.tie,.7);bx(u,.026,.024,.016,c,0,1.435,.066);const t=bx(u,.034,.24,.010,c,0,1.195,.118);t.rotation.x=-.05}
  /* acreditación con el color de su área */
  const cinta=mat(ac,.6);[-1,1].forEach(i=>{miembro(u,[i*.060,1.482,.036],[i*.058,1.440,.108],.005,.005,cinta);miembro(u,[i*.058,1.440,.108],[i*.050,1.365,.130],.005,.005,cinta);miembro(u,[i*.050,1.365,.128],[0,1.205,.136],.005,.005,cinta)});bx(u,.062,.082,.007,bl,0,1.125,.137);bx(u,.062,.022,.008,cinta,0,1.185,.1375);
  cil(u,.047,.052,.12,piel,0,1.45,.005);
  /* cabeza */
  const H=new T.Group();H.position.set(0,1.515,.004);H.scale.setScalar(1.34);u.add(H);
  const craneo=(k,t0,t1)=>{const e=new T.SphereGeometry(.1,44,34,0,6.283,t0,t1),q=e.attributes.position;for(let i=0;i<q.count;i++){const n=q.getY(i)/.1,b=n<0?n*n:0;q.setXYZ(i,q.getX(i)*.90*(1-.24*b)*k,q.getY(i)*1.21*k,q.getZ(i)*.95*(1-.10*b)*k+(n<0?.006*b:0))}e.computeVertexNormals();return e};
  mesh(H,craneo(1,0,3.1416),piel,0,.118,0);
  mesh(H,new T.SphereGeometry(.0112,14,12),piel,0,.110,.0955).scale.set(1,1.05,1);
  [-1,1].forEach(i=>{mesh(H,new T.SphereGeometry(.0175,18,14),bl,i*.034,.137,.0795).scale.set(1,.92,.62);mesh(H,new T.SphereGeometry(.0105,14,12),mat(L.eyes||'#4a3324',.25),i*.0335,.1365,.0866).scale.set(1,1,.5);mesh(H,new T.SphereGeometry(.0062,10,10),mat('#0d0c0c',.15),i*.0335,.1365,.0902).scale.set(1,1,.45);mesh(H,new T.SphereGeometry(.0024,8,8),mat('#ffffff',.1,0,{emissive:'#ffffff',emissiveIntensity:.6}),i*.0335+.003,.1405,.0925);
   const p=mesh(H,new T.SphereGeometry(.0186,18,10,0,6.283,0,1.05),piel,i*.034,.1375,.0795);p.scale.set(1.04,.98,.70);
   const b=mesh(H,new T.CapsuleGeometry(.0034,.024,4,8),pelo,i*.035,.166,.0855);b.rotation.set(0,i*.38,1.571+i*-.04);
   mesh(H,new T.SphereGeometry(.02,14,12),piel,i*.086,.120,.0).scale.set(.45,1.05,.75);
   if(!L.beard)mesh(H,new T.SphereGeometry(.013,12,10),mat('#d9806a',.8,0,{transparent:true,opacity:.22}),i*.051,.094,.0735,0).scale.set(1.05,.7,.45);
   if(L.earrings)mesh(H,new T.SphereGeometry(.006,10,8),mat('#c3c8ce',.25,.9),i*.090,.096,.004)});
  const bo=mesh(H,new T.TorusGeometry(.026,.0032,8,24,1.75),mat(L.beard?'#d9948a':'#9c4a40',.6),0,.092,L.beard?.1015:.0875,0);bo.rotation.z=-1.571-.875;bo.rotation.x=.16;
  /* pelo */
  const cap=(t,inc,k=1)=>{const c=mesh(H,new T.SphereGeometry(.107*k,32,20,0,6.283,0,t),pelo,0,.140,-.004);c.scale.set(.945,1.06,1.0);c.rotation.x=inc;return c};
  const bola=(x,y,z,q,a,b,c,rz=0)=>{const o=mesh(H,new T.SphereGeometry(q,18,14),pelo,x,y,z);o.scale.set(a,b,c);o.rotation.z=rz;return o};
  if(L.style==='curly'){cap(1.55,-.5);for(let i=0;i<70;i++){const t=i*2.4,q=i/70,ph=q*1.95,a=Math.sin(ph)*.104,x=Math.cos(t)*a*.93,z=Math.sin(t)*a,y=.140+Math.cos(ph)*.112;if(z>.045&&y<.205)continue;mesh(H,new T.IcosahedronGeometry(.0235+(i%3)*.004,1),pelo,x,y,z-.004)}}
  else if(L.style==='bun'){cap(1.62,-.52);bola(0,.262,-.040,.044,1,.92,1);mesh(H,new T.TorusGeometry(.030,.007,8,20),mat(ac,.6),0,.232,-.034).rotation.x=1.25;[-1,1].forEach(i=>bola(i*.040,.203,.052,.043,1.10,.44,.80,i*-.45))}
  else if(L.style==='bob'||L.style==='long'){const lg=L.style==='long';cap(1.6,-.38,1.03);const pf=lg?[[.098,.17],[.108,.10],[.110,.02],[.112,-.07],[.098,-.14],[.070,-.155]]:[[.098,.17],[.110,.11],[.114,.055],[.104,.018],[.080,.012]];const b=mesh(H,new T.LatheGeometry(pts(pf),36,.98,4.323),mat(L.hair,.7,0,{side:T.DoubleSide}),0,0,-.006);b.scale.set(.94,1,.98);
   bola(-.022,.206,.050,.056,1.20,.46,.80,.36);bola(.050,.199,.046,.040,1.0,.52,.85,-.70);if(lg)[-1,1].forEach(i=>bola(i*.090,.030,.034,.030,.75,2.6,.8,i*.05))}
  else{cap(1.45,-.46,1.01);bola(.010,.226,.022,.078,1.02,.46,1.0,-.10);bola(-.030,.217,.052,.040,1.1,.55,.85,.30);[-1,1].forEach(i=>bola(i*.084,.150,-.004,.026,.40,1.25,1.15))}
  if(L.beard){const mb=mat(L.hair,.95);const be=mesh(H,craneo(1.05,1.86,1.28),mb,0,.121,.002);be.rotation.x=-.10;[-1,1].forEach(i=>{const q=mesh(H,new T.CapsuleGeometry(.0048,.017,4,8),mb,i*.0125,.0945,.0955);q.rotation.z=1.571+i*.22;q.rotation.y=i*.25})}
  if(L.glasses){[-1,1].forEach(i=>{mesh(H,new T.TorusGeometry(.0235,.0028,10,28),osc,i*.0345,.1365,.0985);miembro(H,[i*.057,.140,.096],[i*.088,.138,.010],.0022,.0022,osc)});bx(H,.022,.0035,.0035,osc,0,.140,.101)}
  if(L.phones){const a=mesh(H,new T.TorusGeometry(.140,.0075,10,36,3.142),mat('#eceae4',.4),0,.128,.010);a.scale.set(.92,1.10,1);[-1,1].forEach(i=>{const c=mesh(H,new T.CylinderGeometry(.034,.034,.026,28),mat('#eceae4',.4),i*.124,.122,.010);c.rotation.z=1.571;const d=mesh(H,new T.CylinderGeometry(.021,.021,.031,24),mat(ac,.5),i*.126,.122,.010);d.rotation.z=1.571})}
  const br=new T.Group();g.add(br);
  [-1,1].forEach(i=>{const hb=[i*.170,1.362+y0,0];let co,mu;
   if(pose==='pie'){co=i<0?[-.232,1.13,-.03]:[.242,1.14,-.02];mu=i<0?[-.222,.90,.05]:[.11,1.13,.225]}
   else if(anda){co=[i*.226,1.12,-.02];mu=[i*.216,.88,.05]}
   else if(pose==='work'){co=[i*.240,.735,.09];mu=[i*.085,.800,.360]}
   else{co=[i*.250,.715,-.02];mu=[i*.12,.625,.250]}
   const p=pose==='work'?br:anda?piv(1.36,-i*.8):g;miembro(p,hb,co,.057,.046,ropa);miembro(p,co,mu,.045,.036,ropa);const d=V(mu).sub(V(co)).normalize(),pu=V(mu).addScaledVector(d,.012);
   miembro(p,mu,pu.toArray(),.032,.030,L.blazer?cam2:ropa);const q=V(mu).addScaledVector(d,.056);const m=mesh(p,new T.SphereGeometry(.037,14,12),piel,q.x,q.y,q.z);m.scale.set(.85,.9,1.18);mesh(p,new T.SphereGeometry(.014,10,8),piel,q.x-i*.028,q.y+.008,q.z+.012).scale.set(1,.9,1.5);
   if(i<0){const w=V(mu).addScaledVector(d,.018),r2=mesh(p,new T.TorusGeometry(.033,.0055,8,20),osc,w.x,w.y,w.z);r2.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d)}
   const x=i*.080;if(sit){miembro(g,[x,.500,.02],[x+i*.03,.500,.43],.082,.062,pant);miembro(g,[x+i*.03,.500,.43],[x+i*.03,.110,.46],.059,.044,pant);const z=mesh(g,new T.SphereGeometry(.062,16,12),zap,x+i*.03,.050,.52);z.scale.set(.74,.72,1.9);bx(g,.088,.018,.225,bl,x+i*.03,.004,.52)}
   else{const G=anda?piv(.9,i):g;miembro(G,[x,.900,0],[x+i*.012,.490,.015],.084,.060,pant);miembro(G,[x+i*.012,.490,.015],[x+i*.018,.100,-.01],.058,.044,pant);const z=mesh(G,new T.SphereGeometry(.062,16,12),zap,x+i*.02,.050,.05);z.scale.set(.74,.72,1.9);bx(G,.088,.018,.225,bl,x+i*.02,.004,.05)}});
  if(pose==='pie'){cil(g,.038,.030,.095,mat(ac,.45),.085,1.130,.300);cil(g,.034,.034,.004,mat('#3b2417',.4),.085,1.219,.300)}
  if(pose==='work')manos.push(br);return g}
 function silla(g,x,z,r=0,c='#2b2927'){const s=new T.Group(),t=mat(c,.62),a=mat('#9a8a6c',.35,.9);s.position.set(x,0,z);s.rotation.y=r;g.add(s);bx(s,.50,.07,.48,t,0,.40,0);const b=bx(s,.46,.56,.05,t,0,.52,-.25);b.rotation.x=-.12;cil(s,.025,.025,.36,a,0,.05,0);for(let i=0;i<5;i++){const p=bx(s,.29,.03,.04,a,0,.045,0);p.position.x=Math.cos(i*1.257)*.145;p.position.z=Math.sin(i*1.257)*.145;p.rotation.y=-i*1.257}}
 function mesa(g,x,z,on,ocup,ac='#0b5d63'){const m=new T.Group(),n=negro();m.position.set(x,0,z);g.add(m);bx(m,1.6,.035,.8,mRoble,0,.715,0);[-1,1].forEach(i=>{bx(m,.045,.70,.045,n,i*.74,0,-.33);bx(m,.045,.70,.045,n,i*.74,0,.33);bx(m,.045,.035,.62,n,i*.74,.680,0)});
  bx(m,1.42,.40,.022,mat(ac,.8),0,.290,.345);bx(m,1.42,.012,.026,laton(),0,.690,.345);bx(m,.62,.004,.40,mat('#2b2724',.7),0,.750,-.06);[0,1,2].forEach(i=>{bx(m,.36,.19,.46,mRoble,.52,.06+i*.20,-.06);bx(m,.12,.012,.012,laton(),.52,.16+i*.20,-.297)});
  if(ocup){const al=mat('#9ea3a5',.35,.8);bx(m,.33,.014,.23,al,0,.750,-.04);const t=new T.Group();t.position.set(0,.760,.075);t.rotation.x=.28;m.add(t);bx(t,.33,.215,.010,al,0,0,0);const pn=mesh(t,new T.PlaneGeometry(.31,.195),on?mat('#ffffff',.5,0,{emissive:'#dfeef0',emissiveIntensity:1.1}):mat('#15191b',.25),0,.108,-.007,0);pn.rotation.y=Math.PI;
   bx(m,.21,.022,.297,mat('#f2f1ed',.9),-.52,.750,-.05).rotation.y=.12;bx(m,.20,.018,.26,mat(ac,.8),-.52,.772,-.05).rotation.y=.2;cil(m,.038,.032,.09,mat('#f3f2ee',.4),.42,.750,.1)}
  cil(m,.075,.08,.015,n,.66,.750,.22);cil(m,.008,.008,.38,n,.66,.765,.22);const l=bx(m,.34,.016,.05,n,.51,1.135,.22);l.castShadow=false}
 const sub=(g,x,z,ry)=>{const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);return s};
 const cojin=(g,w,h,d,m,x,y,z,q=.05)=>{const sh=new T.Shape(),a=w/2-q,b=d/2-q;sh.absarc(a,b,q,0,1.571);sh.absarc(-a,b,q,1.571,3.142);sh.absarc(-a,-b,q,3.142,4.712);sh.absarc(a,-b,q,4.712,6.283);const e=new T.ExtrudeGeometry(sh,{depth:Math.max(.01,h-.05),bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:4,curveSegments:8});e.rotateX(-1.5708);const o=mesh(g,e,m,x,y+.025,z);return o};
 function asiento(g,x,z,ry,w,c){const s=sub(g,x,z,ry),t=mat(c,.95),n=mat('#2a2d2e',.5,.5);cojin(s,w,.18,.80,t,0,.14,0);const k=Math.max(1,Math.round(w/.85));for(let i=0;i<k;i++){const cw=(w-.30)/k;cojin(s,cw-.02,.15,.62,t,-(w-.30)/2+cw*(i+.5),.31,.07);const b=cojin(s,cw-.02,.40,.15,t,-(w-.30)/2+cw*(i+.5),.40,-.27);b.rotation.x=-.12}cojin(s,w,.58,.14,t,0,.16,-.36);[-1,1].forEach(i=>cojin(s,.15,.42,.80,t,i*(w/2-.075),.16,0));[-1,1].forEach(i=>[-1,1].forEach(j=>cil(s,.02,.015,.14,n,i*(w/2-.12),0,j*.30,10)));return s}
 function lampara(g,x,z,h=1.65){const n=laton();cil(g,.15,.16,.02,n,x,0,z);cil(g,.012,.012,h-.2,n,x,.02,z,12);const p=mesh(g,new T.CylinderGeometry(.13,.21,.27,32,1,true),mat('#f3ead6',.9,0,{side:T.DoubleSide,emissive:'#ffd9a0',emissiveIntensity:night?1.5:.25}),x,h-.08,z);if(night){const l=new T.PointLight('#ffcf94',5,5,1.8);l.position.set(x,h-.15,z);g.add(l)}return p}
 const LIB=['#e6e0d3','#24454a','#2f3338','#b4b9bf','#7c4330','#8b8478','#3c4b78','#55623f'];
 function libreria(g,x,z,w,h,ry=0){const s=sub(g,x,z,ry),n=Math.round(h/.40),k=Math.round(w/.8);bx(s,w,h,.02,mRoble,0,0,-.15);for(let j=0;j<=n;j++)bx(s,w,.025,.30,mRoble,0,j*h/n-(j?.025:0),0);for(let i=0;i<=k;i++)bx(s,.025,h,.30,mRoble,-w/2+i*w/k,0,0);
  const L=LIB.map(()=>[]);for(let j=0;j<n;j++)for(let i=0;i<k;i++){let a=-w/2+i*w/k+.03;const lim=a+(w/k-.08)*(.55+rnd()*.45);while(a<lim){const e=.022+rnd()*.03,al=h/n*(.55+rnd()*.28);L[Math.floor(rnd()*8)].push([e,al,a+e/2,j*h/n+.002]);a+=e+.002}}L.forEach((q,i)=>{if(!q.length)return;const o=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(LIB[i],.85),q.length),M=new T.Matrix4();q.forEach((b,t)=>{M.makeScale(b[0],b[1],.19);M.setPosition(b[2],b[3]+b[1]/2,.02);o.setMatrixAt(t,M)});o.castShadow=o.receiveShadow=true;s.add(o)})}
 function redonda(g,x,z,q,h=.73){cil(g,q,q,.035,mRoble,x,h-.035,z,48);cil(g,.045,.045,h-.05,negro(),x,.02,z);cil(g,q*.5,q*.52,.02,negro(),x,0,z,40)}
 const cuadro=(g,w,h,d,f,x,y,z)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);f(c.getContext('2d'),c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;bx(g,w+.05,h+.05,d,mat('#2a2d2e',.5,.4),x,y-.025,z);mesh(g,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.6}),x,y+h/2,z+d/2+.004,0)};
 const pizarra=(c,w,h)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);const k=['#c3c8ce','#e98f6b','#9cc3b4','#a9b7dc'];for(let i=0;i<4;i++){const x=w*(.04+i*.24);c.fillStyle='#37474c';c.fillRect(x,h*.09,w*.13,h*.035);for(let j=0;j<4-(i+1)%3;j++){c.fillStyle=k[(i+j)%4];c.fillRect(x,h*(.20+j*.19),w*.19,h*.15);c.fillStyle='rgba(40,40,40,.45)';c.fillRect(x+w*.015,h*(.235+j*.19),w*.13,h*.018);c.fillRect(x+w*.015,h*(.275+j*.19),w*.09,h*.018)}}};
 const calendario=(c,w,h)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);c.fillStyle='#1f4e55';c.fillRect(0,0,w,h*.16);for(let j=0;j<4;j++)for(let i=0;i<7;i++){c.fillStyle=(i*3+j*5)%11===0?'#6f8296':(i+j*7)%9===4?'#7fb3ad':'#e4e6e2';c.fillRect(w*(.035+i*.135),h*(.23+j*.185),w*.12,h*.155)}};
 const paisaje=(c,w,h)=>{c.fillStyle='#e8eaec';c.fillRect(0,0,w,h);c.fillStyle='#d9824f';c.beginPath();c.arc(w*.68,h*.38,h*.17,0,7);c.fill();[['#a9b48b',.58,.10],['#75875a',.70,.08],['#4b5f40',.83,.05]].forEach(([k,y,a],i)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*(y+a*Math.sin(x/w*5+i*2)));c.lineTo(w,h);c.fill()})};
 /* Cada área: color, suelo, pared y muebles */
 const AREA={'Dirección':{c:'#1c464d',s:'#8f938d',n:'#3c4644'},'Trabajo':{c:'#8a3f28',s:'#9d9084',n:'#4a3d36'},'Personal':{c:'#475536',s:'#949483',n:'#40443a'},'Estudios':{c:'#33426f',s:'#909299',n:'#3b3f4c'},'Común':{c:'#565c63',s:'#b9b2a4',n:'#443f38'}},OTRA={c:'#65556f',s:'#b5afb6',n:'#443b4e'};
 const area=d=>AREA[d]||OTRA;
 const serie=(g,w,h,d,m,ps)=>{const o=new T.InstancedMesh(new T.BoxGeometry(w,h,d),m,ps.length),k=new T.Matrix4();ps.forEach((p,i)=>o.setMatrixAt(i,k.makeTranslation(p[0],p[1]+h/2,p[2])));o.castShadow=o.receiveShadow=true;g.add(o);return o};
 /* Panel de listones de nogal con remate de latón */
 function listones(g,x,z,w,h,y=0){bx(g,w,h,.05,mat('#2c211a',.9),x,y,z);const n=Math.floor(w/.13);serie(g,.075,h,.05,mRoble,Array.from({length:n},(_,i)=>[x-w/2+(i+.5)*w/n,y,z+.045]));bx(g,w+.02,.025,.13,laton(),x,y+h,z+.02)}
 let mCris,comun;
 /* Mampara de vidrio con perfil negro. eje x o z */
 function vidriera(g,x,z,l,ejex,h=2.35,y=0){const n=Math.max(1,Math.round(l/2.1)),a=(w,hh,d,m,px,py,pz)=>ejex?bx(g,w,hh,d,m,x+px,y+py,z+pz):bx(g,d,hh,w,m,x+pz,y+py,z+px);a(l,h-.08,.012,mCris,0,.05,0).castShadow=false;a(l,.07,.06,negro(),0,0,0);a(l,.06,.06,negro(),0,h-.06,0);for(let i=0;i<=n;i++)a(.035,h,.05,negro(),-l/2+i*l/n,0,0)}
 function puerta(g,x,z,w,c,h=2.35){const p=sub(g,x-w/2,z,.95);bx(p,w-.04,h-.14,.014,mCris,w/2,.05,0).castShadow=false;[[.02,.04],[w-.02,.04]].forEach(q=>bx(p,.04,h-.10,.045,negro(),q[0],.02,0));bx(p,w,.05,.045,negro(),w/2,.02,0);bx(p,w,.05,.045,negro(),w/2,h-.13,0);[-1,1].forEach(i=>bx(p,.022,.75,.022,laton(),w-.12,.70,i*.05));bx(g,w,.06,.06,negro(),x,h-.06,z);bx(g,w+.3,.012,.7,mat(c,.95),x,.012,z+.45,0)}
 function colgante(g,x,y,z,t=.5){cil(g,.006,.006,t,negro(),x,y,z,8);const m=mesh(g,new T.SphereGeometry(.17,28,14,0,6.283,0,1.571),mat('#b4b9bf',.32,.95,{side:T.DoubleSide}),x,y-.10,z);m.scale.y=.85;const b=mesh(g,new T.SphereGeometry(.06,16,12),mat('#fff3da',.4,0,{emissive:'#ffd9a0',emissiveIntensity:night?2.4:.8}),x,y-.10,z,0)}
 const abstracto=(a,b,d)=>(c,w,h)=>{c.fillStyle='#e9e3d7';c.fillRect(0,0,w,h);c.fillStyle=a;c.beginPath();c.arc(w*.36,h*.55,h*.34,0,7);c.fill();c.fillStyle=b;c.fillRect(w*.44,h*.16,w*.30,h*.62);c.fillStyle=d;c.beginPath();c.arc(w*.70,h*.68,h*.17,0,7);c.fill();c.strokeStyle='#1f1d1b';c.lineWidth=h*.012;c.beginPath();c.moveTo(w*.12,h*.86);c.lineTo(w*.88,h*.24);c.stroke()};
 const curva=(c,w,h)=>{c.fillStyle='#16191b';c.fillRect(0,0,w,h);c.fillStyle='#e9e3d7';c.font=`600 ${h*.09}px "Hanken Grotesk",sans-serif`;[[.62,'#b4b9bf'],[.44,'#8fb0ad']].forEach(([y,k],q)=>{c.strokeStyle=k;c.lineWidth=h*.02;c.beginPath();for(let i=0;i<=12;i++){const X=w*(.08+i*.07),Y=h*(y+.22-i*.028+Math.sin(i*1.7+q*2)*.05);i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()});for(let i=0;i<5;i++){c.fillStyle='rgba(233,227,215,.14)';c.fillRect(w*.08,h*(.2+i*.16),w*.84,h*.004)}};
 function aparador(g,x,z,w,h=.72,ry=0){const s=sub(g,x,z,ry),n=Math.max(2,Math.round(w/.6));bx(s,w,h-.16,.44,mRoble,0,.14,0);bx(s,w+.04,.03,.47,mat('#22201e',.3),0,h-.02,0);for(let i=0;i<n;i++){const a=-w/2+(i+.5)*w/n;if(i)bx(s,.008,h-.18,.006,negro(),-w/2+i*w/n,.15,.221);bx(s,.014,.16,.02,laton(),a+w/n*.36,h*.45,.232)}[-1,1].forEach(i=>[-1,1].forEach(j=>cil(s,.016,.012,.14,laton(),i*(w/2-.1),0,j*.16,10)));return s}
 const jarron=(g,x,y,z,c='#d9d2c3',k=1)=>{const o=mesh(g,new T.LatheGeometry([[0,0],[.05,0],[.085,.07],[.075,.14],[.032,.20],[.04,.24]].map(p=>new T.Vector2(p[0]*k,p[1]*k)),28),mat(c,.5,0,{side:T.DoubleSide}),x,y,z);for(let i=0;i<5;i++){const a=i*1.257;miembro(g,[x,y+.2*k,z],[x+Math.cos(a)*.09*k,y+(.42+i*.02)*k,z+Math.sin(a)*.09*k],.003,.003,mat('#6b5a3c',.9));mesh(g,new T.SphereGeometry(.028*k,8,6),mat('#c9b48c',.95),x+Math.cos(a)*.09*k,y+(.44+i*.02)*k,z+Math.sin(a)*.09*k)}return o};
 /* Vegetación: hojas instanciadas, un solo dibujo por mata */
 const VER=['#3f5b3c','#527248','#6b8a57','#2f4a35','#7f9a6a'];
 function hojas(g,ps,t=.07,tonos=VER){const o=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat('#ffffff',.85),ps.length),k=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();ps.forEach((p,i)=>{const u=t*(.7+rnd()*.7);k.compose(new T.Vector3(p[0],p[1],p[2]),q.setFromEuler(e.set(rnd()*3,rnd()*3,rnd()*3)),new T.Vector3(u,u*.38,u*.8));o.setMatrixAt(i,k);o.setColorAt(i,c.set(tonos[Math.floor(rnd()*tonos.length)]))});o.castShadow=o.receiveShadow=true;g.add(o);return o}
 const nube=(x,y,z,a,b,d,n)=>Array.from({length:n},()=>{const u=rnd()*6.283,v=Math.acos(2*rnd()-1),w=Math.cbrt(.35+rnd()*.65);return [x+Math.sin(v)*Math.cos(u)*a*w,y+Math.cos(v)*b*w,z+Math.sin(v)*Math.sin(u)*d*w]});
 function jardin(g,x,z,w,h){bx(g,w,h,.07,mat('#26332a',1),x,0,z);const n=Math.round(w*h*150);hojas(g,Array.from({length:n},()=>[x-w/2+.04+rnd()*(w-.08),.08+rnd()*(h-.12),z+.05+rnd()*.07]),.075);bx(g,w+.06,.035,.14,negro(),x,h,z+.02)}
 function jardinera(g,x,z,w,ry=0){const p=sub(g,x,z,ry);bx(p,w,.42,.34,mat('#3b4046',.7),0,0,0);bx(p,w-.06,.02,.28,mat('#2b2622',1),0,.41,0);const ps=[];for(let i=0,n=Math.round(w/.34);i<n;i++)ps.push(...nube(-w/2+(i+.5)*w/n,.62+(i%3)*.07,0,.20,.22+(i%3)*.06,.15,34));hojas(p,ps,.065)}
 function olivo(g,x,z,k=1){const p=sub(g,x,z,0);p.scale.setScalar(k);const tr=mat('#6f655b',.95),m=mat('#8f969c',.75);cil(p,.36,.28,.50,m,0,0,0,40);cil(p,.33,.33,.02,mat('#2b2622',1),0,.49,0,32);miembro(p,[0,.45,0],[.05,.95,.02],.055,.045,tr);miembro(p,[.05,.95,.02],[-.16,1.42,.05],.042,.026,tr);miembro(p,[.05,.95,.02],[.24,1.45,-.06],.040,.024,tr);miembro(p,[.05,.95,.02],[.04,1.6,.12],.034,.02,tr);hojas(p,[...nube(-.22,1.62,.05,.40,.30,.38,170),...nube(.28,1.66,-.08,.42,.30,.40,170),...nube(.03,1.88,.08,.40,.27,.38,150)],.062,['#6f8468','#85977a','#5a7058','#9aa98c'])}
 const papel=(g,x,y,z,ry=0,c='#f5f2ea')=>bx(g,.21,.012,.30,mat(c,.9),x,y,z).rotation.y=ry;
 function flexo(g,x,y,z){cil(g,.07,.075,.015,laton(),x,y,z);cil(g,.007,.007,.30,laton(),x,y,z,10);const p=mesh(g,new T.CylinderGeometry(.045,.10,.10,24,1,true),mat('#1d3f38',.4,0,{side:T.DoubleSide,emissive:'#ffcf94',emissiveIntensity:night?.5:0}),x,y+.33,z)}
 function mobiliario(g,d,cx,cz,ZW,ZD,alto){const zp=cz-ZD/2+.20,zf=cz+ZD/2,A=area(d),c=A.c,x0=cx-ZW/2,x1=cx+ZW/2,cuero='#643a24',z=zf-2.35;
  const pint=mat('#2a2725',.55,.3);
  if(d==='Dirección'){redonda(g,cx-.3,z,.55,.40);asiento(g,cx-1.75,z-.05,1.35,.98,cuero);asiento(g,cx+1.15,z-.05,-1.35,.98,cuero);asiento(g,cx-.3,z-1.02,0,1.7,c);jarron(g,cx-.3,.40,z-.05,'#d9d2c3',.8);papel(g,cx-.58,.40,z+.16,.5);papel(g,cx-.02,.40,z+.18,-.3,c);
   cuadro(g,1.6,.95,.03,calendario,cx-2.3,1.10,zp);cuadro(g,1.5,1.0,.03,abstracto('#1f555c','#b4b9bf','#7c4330'),cx,1.08,zp);const a=aparador(g,cx+2.6,zp+.20,2.1);jarron(a,-.75,.70,0);const e=mesh(a,new T.SphereGeometry(.15,28,20),mat('#2f5a60',.4),.05,.93,0);const an=mesh(a,new T.TorusGeometry(.17,.008,8,36),laton(),.05,.93,0);an.rotation.z=.4;cil(a,.08,.09,.03,laton(),.05,.71,0);[0,1,2].forEach(i=>bx(a,.26,.04,.19,mat(LIB[i+1],.8),.68,.71+i*.04,0).rotation.y=i*.12);
   lampara(g,cx+1.95,z-.95,1.6);planta(g,x1-.6,zf-1.6,1.25);planta(g,x0+.6,zf-1.65,1.0)}
  else if(d==='Trabajo'){cuadro(g,2.7,1.05,.03,pizarra,cx+.3,1.05,zp);libreria(g,x0+1.25,zp+.10,1.6,2.0);
   const m=z+.05,X=cx-.75;bx(g,2.7,.05,1.0,mRoble,X,.88,m);[-1,1].forEach(i=>bx(g,.05,.88,.85,negro(),X+i*1.2,0,m));bx(g,2.3,.03,.03,laton(),X,.22,m);[-.8,0,.8].forEach(i=>{cil(g,.17,.17,.05,mat(cuero,.7),X+i,.64,m+.82);cil(g,.018,.018,.62,negro(),X+i,.02,m+.82,12);cil(g,.17,.18,.02,negro(),X+i,0,m+.82);const o=mesh(g,new T.TorusGeometry(.13,.008,8,28),laton(),X+i,.25,m+.82);o.rotation.x=1.571});
   papel(g,X-.95,.93,m-.1,.3,'#aeb5bd');papel(g,X-.6,.93,m+.12,-.2);papel(g,X-.25,.93,m-.08,.1,'#9cb5ab');papel(g,X+.2,.93,m+.1,-.3);bx(g,.36,.02,.25,mat('#9ea3a5',.35,.8),X+.85,.93,m);[c,'#b4b9bf','#1f555c','#566a3f'].forEach((k,i)=>bx(g,.07,.006,.13,mat(k,.6),X+.42+i*.05,.932+i*.004,m-.22).rotation.y=i*.22-.3);
   /* cabina: dos platos, mezclador y monitores */
   const q=sub(g,x1-.75,z-.05,-1.571);bx(q,1.75,.80,.62,mRoble,0,0,0);bx(q,1.79,.03,.66,mat('#22201e',.3),0,.80,0);bx(q,1.75,.012,.01,laton(),0,.40,.315);[-1,1].forEach(i=>{bx(q,.44,.07,.42,pint,i*.52,.83,0);cil(q,.15,.15,.02,mat('#111',.25,.2),i*.52,.90,.02,40);cil(q,.05,.05,.024,mat(c,.5),i*.52,.90,.02,24);const s=bx(q,.30,.46,.30,mat('#191817',.6),i*1.18,.72,0);bx(q,.05,.72,.05,negro(),i*1.18,0,0);bx(q,.28,.02,.28,negro(),i*1.18,0,0);[[.60,.055],[.0,.10]].forEach(([_,u],k)=>{const o=cil(q,u,u,.02,mat(k?'#33363a':'#b4b9bf',.4,.4),i*1.18,(k?.88:1.07)-.01,.155,28);o.rotation.x=1.571})});bx(q,.40,.09,.42,pint,0,.83,0);for(let i=0;i<4;i++)for(let j=0;j<3;j++)cil(q,.014,.014,.02,laton(),-.135+i*.09,.92,-.13+j*.09,10);
   planta(g,x0+.6,zf-1.65,1.2)}
  else if(d==='Personal'){const al=mesh(g,new T.CylinderGeometry(1.55,1.55,.014,72),mat(night?'#8f8778':'#c4bcac',1),cx-.75,.034,z+.05);al.castShadow=false;asiento(g,cx-2.45,z,1.571,2.1,c);asiento(g,cx+.75,z-.35,-1.25,1.0,cuero);redonda(g,cx-.75,z+.05,.45,.38);redonda(g,cx-.40,z+.42,.28,.30);cil(g,.045,.035,.09,mat('#e9e3d7',.4),cx-.62,.38,z);bx(g,.24,.03,.17,mat('#7c4330',.8),cx-.9,.38,z+.15).rotation.y=.4;lampara(g,cx+1.0,z+.65);
   const a=aparador(g,cx+2.55,zp+.20,2.1);bx(a,.42,.07,.34,mRoble,-.55,.70,0);cil(a,.14,.14,.012,mat('#111',.25,.2),-.58,.77,0,36);cil(a,.045,.045,.014,mat(c,.6),-.58,.77,0,24);miembro(a,[-.40,.79,-.10],[-.50,.79,.05],.005,.005,laton());jarron(a,.10,.70,0);for(let i=0;i<14;i++)bx(a,.012,.30,.30,mat(LIB[i%8],.8),.55+i*.018,.70,0);
   /* perchero y maleta */
   const X=x1-.75,Z=z-.35;cil(g,.02,.02,1.7,laton(),X,0,Z,12);cil(g,.20,.21,.025,negro(),X,0,Z);for(let i=0;i<5;i++){const t=i*1.257;miembro(g,[X,1.62,Z],[X+Math.cos(t)*.17,1.70,Z+Math.sin(t)*.17],.010,.010,laton())}const ab=mesh(g,new T.CylinderGeometry(.07,.17,.85,20),mat('#8a6b45',.95),X+.13,1.16,Z+.08);ab.scale.z=.6;const so=cil(g,.10,.11,.09,mat('#2b2724',.9),X-.12,1.70,Z-.05);cil(g,.18,.18,.012,mat('#2b2724',.9),X-.12,1.69,Z-.05,28);
   cojin(g,.46,.62,.26,mat('#3a4a45',.5,.2),X-.02,.06,Z+.95,.06);[-1,1].forEach(i=>{cil(g,.009,.009,.30,mat('#9ea3a5',.3,.9),X-.02+i*.11,.66,Z+.95,8);cil(g,.035,.035,.03,negro(),X-.02+i*.17,.02,Z+.95)});bx(g,.24,.03,.03,negro(),X-.02,.95,Z+.95);
   planta(g,x1-.6,zf-1.45,1.0);planta(g,x0+.55,zp+.55,1.35)}
  else if(d==='Estudios'){libreria(g,cx-1.75,zp+.10,4.0,1.6);libreria(g,cx+2.3,zp+.10,2.4,1.6);const X=cx-1.0;bx(g,2.3,.045,1.0,mRoble,X,.71,z);[-1,1].forEach(i=>{bx(g,.05,.71,.80,negro(),X+i*.95,0,z)});[[-.55,.86,Math.PI],[.55,.86,Math.PI],[-.55,-.86,0],[.55,-.86,0]].forEach(p=>silla(g,X+p[0],z+p[1],p[2],c));flexo(g,X-.02,.755,z-.10);
   let y=.755;[c,'#b4b9bf','#e6e0d3','#7c4330'].forEach((k,i)=>{bx(g,.30,.045,.22,mat(k,.85),X-.85,y,z-.15).rotation.y=i*.18;y+=.045});bx(g,.42,.012,.29,mat('#f5f2ea',.9),X-.45,.755,z+.24);bx(g,.33,.014,.23,mat('#9ea3a5',.35,.8),X+.55,.755,z+.22);papel(g,X+.85,.755,z-.18,.3);
   asiento(g,cx+1.95,z-.55,-.75,1.0,cuero);lampara(g,cx+2.75,z-1.05,1.55);redonda(g,cx+1.35,z+.25,.24,.46);cil(g,.04,.033,.08,mat('#e9e3d7',.4),cx+1.35,.46,z+.25);
   /* piano */
   const p=sub(g,x1-.52,z+.62,-1.571),pn=mat('#171615',.18,.1);bx(p,1.45,1.05,.30,pn,0,0,-.12);bx(p,1.45,.12,.30,pn,0,.60,.15);bx(p,1.32,.022,.15,mat('#f7f3ea',.35),0,.72,.20);serie(p,.022,.02,.09,mat('#0e0e0e',.3),Array.from({length:35},(_,i)=>i).filter(i=>![2,6].includes(i%7)).map(i=>[-.64+i*.0372,.742,.17]));[-1,1].forEach(i=>bx(p,.05,.62,.05,pn,i*.68,0,.26));bx(p,.42,.26,.02,mat('#f5f2ea',.9),0,.92,.05).rotation.x=-.2;bx(p,.62,.07,.32,mat('#2b2724',.7),0,.42,.72);[-1,1].forEach(i=>bx(p,.04,.42,.28,pn,i*.26,0,.72));
   planta(g,x0+.6,zf-1.65,1.15)}
  else{redonda(g,cx,z,.6);[-1,1].forEach(i=>silla(g,cx+i*.95,z,-i*1.571,c));planta(g,x1-.65,zf-1.6,1)}}
 function letrero(g,t,x,y,z,al,c='#e3e6ea'){const m=rotulo(g,t,c,0,0,al);m.rotation.x=0;m.position.set(x,y,z);return m}
 /* Eje central: reuniones, cafetería y recepción */
 function comunes(ga,gb,cx,w,fin){const c=area('Común').c,cuero='#643a24',rm=5.7,z0=.40;let g=ga;
  bx(g,w,.012,rm,mNogal,cx,0,z0+rm/2);bx(g,w-.7,.016,rm-1.5,mat(night?'#443f38':'#978f82',1),cx,.004,z0+rm/2-.2);
  listones(g,cx,z0+.05,w,2.35);cuadro(g,2.0,1.1,.04,curva,cx,1.0,z0+.17);
  [-1,1].forEach(i=>vidriera(g,cx+i*w/2,z0+rm/2,rm,false));const dw=1.1,xd=cx+w/2-.85;vidriera(g,cx-w/2+(w-.85-dw/2)/2-.0,z0+rm,w-.85-dw/2,true);vidriera(g,cx+w/2-(.85-dw/2)/2,z0+rm,.85-dw/2,true);puerta(g,xd,z0+rm,dw,c);
  const zm=z0+2.75;bx(g,1.25,.05,3.1,mRoble,cx,.71,zm);[-1,1].forEach(i=>{bx(g,.75,.71,.06,negro(),cx,0,zm+i*1.1)});bx(g,.10,.004,2.7,laton(),cx,.761,zm);[-1,0,1].forEach(k=>[-1,1].forEach(i=>silla(g,cx+i*.98,zm+k*.95,-i*1.571,cuero)));silla(g,cx,zm+1.95,Math.PI,cuero);[-1,0,1].forEach(k=>[-1,1].forEach(i=>papel(g,cx+i*.38,.762,zm+k*.95,1.571)));
  bx(g,.06,.06,rm,negro(),cx,2.31,z0+rm/2);[-1,0,1].forEach(k=>colgante(g,cx,1.85,zm+k*.95,.48));planta(g,cx-w/2+.5,z0+rm-.55,1.1);
  rots.push(rotulo(g,'Reuniones','#eef0f2',cx-w/2+1.0,z0+rm-.42,.46));
  /* cafetería */
  g=gb;const b=z0+rm+.95,xb=cx-.55,wb=w-1.3;bx(g,wb,.88,.60,mRoble,xb,0,b);bx(g,wb+.05,.04,.65,mPiedra,xb,.88,b);bx(g,wb,.012,.01,laton(),xb,.62,b+.306);for(let i=1;i<4;i++)bx(g,.008,.86,.006,negro(),xb-wb/2+i*wb/4,.01,b+.302);
  const cr=mat('#b9bbb9',.22,.95),n=mat('#1b1a19',.4,.4);bx(g,.62,.36,.42,cr,xb-.75,.96,b);bx(g,.62,.10,.46,n,xb-.75,1.30,b);bx(g,.56,.03,.30,n,xb-.75,.92,b+.16);[-1,1].forEach(i=>{cil(g,.035,.035,.05,n,xb-.75+i*.14,1.12,b+.25);const o=cil(g,.012,.012,.12,mRoble,xb-.75+i*.14,1.10,b+.31,10);o.rotation.x=1.571;cil(g,.032,.026,.06,mat('#f3efe6',.4),xb-.75+i*.14,.95,b+.25)});for(let i=0;i<4;i++)cil(g,.034,.028,.06,mat('#f3efe6',.4),xb-.92+i*.11,1.40,b);
  cil(g,.09,.07,.20,n,xb-.18,.92,b);[0,1,2].forEach(i=>cil(g,.055,.055,.17,mat(['#7c4330','#b4b9bf','#2f3a35'][i],.5),xb+.15+i*.14,.92,b-.08));const fr=mesh(g,new T.SphereGeometry(.17,24,12,0,6.283,1.571,1.571),mat('#34302c',.6,0,{side:T.DoubleSide}),xb+.95,1.09,b);[[0,'#a83a2a'],[2.1,'#c98f35'],[4.2,'#7d8f3c']].forEach(([a,k])=>mesh(g,new T.SphereGeometry(.06,16,12),mat(k,.5),xb+.95+Math.cos(a)*.07,1.10,b+Math.sin(a)*.07));
  const h=b+1.75;bx(g,2.3,.05,.72,mPiedra,cx,1.02,h);[-1,1].forEach(i=>bx(g,.05,1.02,.55,negro(),cx+i*.95,0,h));bx(g,1.9,.03,.03,laton(),cx,.25,h);[-.7,0,.7].forEach(i=>[1,-1].forEach(k=>{if(k<0&&!i)return;const X=cx+i,Z=h+k*.68;cil(g,.17,.17,.05,mat(cuero,.7),X,.74,Z);cil(g,.018,.018,.72,negro(),X,.02,Z,12);cil(g,.17,.18,.02,negro(),X,0,Z)}));cil(g,.036,.03,.07,mat('#f3efe6',.4),cx-.5,1.07,h+.1);cil(g,.036,.03,.07,mat('#f3efe6',.4),cx+.45,1.07,h-.08);jarron(g,cx,1.07,h);
  /* recepción */
  const p=h+1.75,wp=w-1.0;jardin(g,cx,p,wp,1.75);letrero(g,'Mi oficina',cx,1.44,p+.09,.44);
  const q=p+1.45;bx(g,2.7,1.02,.60,mPiedra,cx,0,q);bx(g,2.78,.045,.70,mRoble,cx,1.02,q);bx(g,2.7,.02,.012,laton(),cx,.12,q+.302);bx(g,2.7,.02,.012,laton(),cx,.88,q+.302);silla(g,cx-.4,q-.75,0,cuero);bx(g,.46,.29,.02,n,cx-.95,1.16,q-.10);bx(g,.03,.10,.03,n,cx-.95,1.065,q-.10);jarron(g,cx+1.05,1.065,q,'#d9d2c3',1.15);bx(g,.24,.03,.18,mat(c,.8),cx+.45,1.065,q+.05);
  [-1,1].forEach(i=>planta(g,cx+i*(wp/2-.15),p+.55,1.25));
  olivo(g,cx-1.15,q+2.8,.95);olivo(g,cx+1.2,q+2.8,.8);jardinera(g,cx+.02,q+2.8,1.35);
  rots.push(rotulo(g,'Recepción','#2b2118',cx-w/2+.2,q+1.05,.46));bx(g,2.2,.02,.95,mat('#2b2724',1),cx,.0,fin-.62,0);
  if(night)[[cx,1.7,zm],[cx,1.9,h],[cx,2.6,q+.2]].forEach(k=>{const l=new T.PointLight('#ffcf94',9,7,1.7);l.position.set(...k);(k[2]<z0+rm?ga:gb).add(l)});
  marcas.push({k:'dep',t:'Común',col:c,f:filas.length-1,d:'Común',v:new T.Vector3(cx,.02,q+1.0)});comun={d:'Común',x0:cx-w/2-.2,x1:cx+w/2+.2,z0:z0+3.2,z1:fin-1.2,cx,q,paso:b+.60}}
 function rotulo(g,t,c,x,z,al){const cv=document.createElement('canvas'),k=cv.getContext('2d'),f='600 190px "Hanken Grotesk",system-ui,sans-serif';k.font=f;const w=Math.ceil(k.measureText(t).width)+20;cv.width=w;cv.height=250;k.font=f;k.fillStyle=c;k.textBaseline='middle';k.fillText(t,10,128);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;const m=new T.Mesh(new T.PlaneGeometry(al*w/250,al),new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false}));m.rotation.x=-1.5708;m.position.set(x+al*w/500,.028,z);g.add(m);return m}
 function planta(g,x,z,k=1){cil(g,.21*k,.16*k,.42*k,mat('#34302c',.6),x,0,z,32);cil(g,.213*k,.211*k,.02*k,laton(),x,.38*k,z,32);const a=mat('#3f5f45',.75,0,{side:T.DoubleSide}),b=mat('#547456',.75,0,{side:T.DoubleSide});for(let i=0;i<26;i++){const t=i*2.399,q=.35+.65*(i/26),o=mesh(g,new T.SphereGeometry(.5,10,6),i%2?a:b);o.scale.set(.13*k,.025*k,.62*k*(1.15-q*.35));const inc=1.35-q*.95,L=.31*k*(1.15-q*.35);o.rotation.order='YXZ';o.rotation.set(-inc,t,0);o.position.set(x+Math.sin(t)*Math.cos(inc)*L,.42*k+Math.sin(inc)*L,z+Math.cos(t)*Math.cos(inc)*L)}}
 function entorno(){const s=new T.Scene();s.background=new T.Color(night?'#1b2226':'#c9cfd0');const p=(w,h,x,y,z,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};const k=night?.6:4;p(14,8,0,3,-9,new T.Color(k,k,k*1.08));p(10,10,0,9,0,new T.Color(night?1.4:2.2,night?1.25:2.2,night?1:2.15));p(30,30,0,-6,0,new T.Color(.35,.3,.25));const g=new T.PMREMGenerator(R),t=g.fromScene(s,.05).texture;g.dispose();return t}
 function inicia(){R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,preserveDrawingBuffer:false});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
  mSuelo=new T.MeshStandardMaterial({map:lienzo(piedra,8,6),color:'#a9adb2',roughness:.42});mNogal=new T.MeshStandardMaterial({map:lienzo(roble(29,12),1.1,1),color:'#a8927a',roughness:.5});mRoble=new T.MeshStandardMaterial({map:lienzo(roble(29,4),.5,.5),color:'#b59c82',roughness:.48});mHorm=new T.MeshStandardMaterial({map:lienzo(hormigon,1,1),color:'#a3a7ac',roughness:.9});mPiedra=new T.MeshStandardMaterial({map:lienzo(piedra,.4,.3),color:'#62666c',roughness:.35});
  persp=new T.PerspectiveCamera(26,1,2,320);orto=new T.OrthographicCamera(-1,1,1,-1,.1,80);
  new ResizeObserver(()=>pide()).observe(caja3());
  const gl=$('gl'),pt=new Map();let sep=0;
  gl.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);gl.setPointerCapture(e.pointerId)});
  gl.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a||vista!=='3d')return;if(pt.size===2){const o=[...pt].find(x=>x[0]!==e.pointerId)[1],d=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(sep)zoom=Math.min(2.6,Math.max(.95,zoom*d/sep));sep=d}else{az=Math.min(1.4,Math.max(.12,az-(e.clientX-a[0])*.005));el=Math.min(1.35,Math.max(.22,el+(e.clientY-a[1])*.004))}pt.set(e.pointerId,[e.clientX,e.clientY]);pide()});
  ['pointerup','pointercancel'].forEach(n=>gl.addEventListener(n,e=>{pt.delete(e.pointerId);sep=0}));
  gl.addEventListener('wheel',e=>{if(vista!=='3d'||!(e.ctrlKey||e.metaKey))return;e.preventDefault();zoom=Math.min(2.6,Math.max(.95,zoom*Math.exp(-e.deltaY*.004)));pide()},{passive:false});
  new MutationObserver(()=>ultimo&&api.monta(ultimo)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>ultimo&&api.monta(ultimo));
  const irA=e=>{const b=e.target.closest('[data-z]');if(!b)return;foco=b.dataset.z||null;vista='3d';zoom=1;$('plan').classList.remove('alz');botones();pide()};$('zonas').addEventListener('click',irA);$('ets').addEventListener('click',irA);document.fonts?.load('600 40px "Hanken Grotesk"').then(()=>ultimo&&api.monta(ultimo)).catch(()=>{});
  $('vistas').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vista=b.dataset.v;zoom=1;foco=null;$('plan').classList.toggle('alz',vista[0]==='a');botones();pide()});
  const quieto=matchMedia('(prefers-reduced-motion:reduce)');setInterval(()=>{if(!manos.length||quieto.matches||document.hidden)return;const t=performance.now()/1000;manos.forEach((m,i)=>m.position.y=Math.sin(t*9+i)*.004);R.render(sc,cam)},90)}
 const botones=()=>{const v=[['3d','3D'],['planta','Planta'],...filas.map((_,i)=>['a'+i,filas.length>1?'Alzado '+'ABCDEF'[i]:'Alzado'])];$('vistas').innerHTML=v.map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===vista}">${t}</button>`).join('');$('zonas').innerHTML=[{d:'',t:'Todas'},...zonas.map(z=>({d:z.d,t:z.d}))].map(z=>`<button data-z="${esc(z.d)}" aria-pressed="${(foco||'')===z.d&&vista==='3d'}"${z.d?` style="--z:${area(z.d).c}"`:''}>${esc(z.t)}</button>`).join('')};
 function sala(){mCris=new T.MeshPhysicalMaterial({color:'#e9eeec',roughness:.04,transparent:true,opacity:night?.07:.11,side:T.DoubleSide,depthWrite:false});const g=mundo,ac=negro();bx(g,W+.5,.22,D+.5,mat('#33363a',.8),W/2-.05,-.24,D/2-.05);bx(g,W,.02,D,mSuelo,W/2,-.02,D/2);
  /* fachada acristalada al fondo */
  bx(g,W+.3,.42,.22,mHorm,W/2-.15,0,-.11);bx(g,W+.3,.34,.22,mHorm,W/2-.15,AL-.34,-.11);
  const vid=new T.MeshPhysicalMaterial({color:night?'#203040':'#dfeaec',roughness:.06,transparent:true,opacity:night?.55:.28,side:T.DoubleSide});const v=bx(g,W,AL-.76,.02,vid,W/2,.42,-.1,0);v.castShadow=false;
  const nv=Math.round(W/1.5);for(let i=0;i<=nv;i++)bx(g,.05,AL-.76,.1,ac,i*W/nv,.42,-.1);bx(g,W,.04,.1,ac,W/2,2.1,-.1);
  bx(g,.22,AL,D+.3,mHorm,-.11,0,D/2-.05);serie(g,.05,2.3,.075,mRoble,Array.from({length:Math.floor((D-.3)/.14)},(_,i)=>[.02,.0,.2+i*.14]));bx(g,.09,.025,D,laton(),.03,2.3,D/2)}
 /* ---------- La gente se mueve ---------- */
 let gente=new Map(),vivos=0,sucio=true,cuadro_=0,antes=0;
 const quietos=matchMedia('(prefers-reduced-motion:reduce)');
 function ver(o){if(o.fijo||!o.w)return;const fuera=o.en!=='casa'&&vista[0]!=='a';o.w.visible=fuera;o.f.visible=!fuera;if(fuera)o.m.v.set(o.w.position.x,1.98,o.w.position.z);else o.m.v.set(o.hx,o.hy,o.hz)}
 function ruta(o,des){const Zo=zonas[o.i],pa=o.z+.95,xl=Math.min(...zonas.filter(z=>z.izq&&z.xp).map(z=>z.x1))+.5,xr=Math.max(...zonas.filter(z=>!z.izq&&z.xp).map(z=>z.x0))-.5,lado=Z=>Z.izq?xl:xr,cor=Z=>Z.z1+.62,cz=Z=>Z.fi?cor(Z):comun.paso,
  sal=(Z,x,z)=>[[x,z],[Z.carril,z],[Z.carril,Z.z1-.5],[Z.xp,Z.z1-.5],[Z.xp,cor(Z)]],yo=[[o.hx,o.hz],...(o.pie?[]:[[o.x+1.17,o.hz]]),[o.x+(o.pie?.42:1.17),pa]],fuera=[...yo,...sal(Zo,yo[yo.length-1][0],pa).slice(1)];
  if(des==='cafe')return {p:[...fuera,[lado(Zo),cz(Zo)],...(Zo.fi?[[lado(Zo),comun.paso]]:[]),[comun.cx-.95,comun.paso]],mira:Math.PI};
  if(des.startsWith('recepcion')){const n=+des.split(':')[1]||0,x=comun.cx+(des.includes('duda')?-1.0:.25)+n*.62,z=comun.q+.98;return {p:[...fuera,[lado(Zo),cz(Zo)],[lado(Zo),z+.25],[x,z+.25],[x,z]],mira:des.includes('duda')?az:Math.PI}}
  const t=gente.get(des);if(!t||t.fijo||t===o)return null;const Zt=zonas[t.i],llega=[t.x,t.z+.95];
  if(t.i===o.i)return {p:[...yo,llega],mira:Math.PI};
  const med=Zo.fi===Zt.fi?[[lado(Zo),cz(Zo)],[lado(Zt),cz(Zt)]]:[[lado(Zo),cz(Zo)],[lado(Zo),cz(Zt)],...(Zo.izq===Zt.izq?[]:[[lado(Zt),cz(Zt)]])];
  return {p:[...fuera,...med,...sal(Zt,...llega).reverse()],mira:Math.PI}}
 function anda(){if(cuadro_)return;const f=t=>{cuadro_=0;if(!sc)return;if(t-antes>32){const dt=Math.min(.12,(t-antes)/1000||.03);antes=t;let n=0;gente.forEach(o=>{if(!o.pasos)return;n++;let q=dt*1.55;const p=o.w.position;
   while(q>0&&o.pasos.length){const [x,z]=o.pasos[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.001)o.giro=Math.atan2(dx,dz);if(d<=q){p.x=x;p.z=z;q-=d;o.pasos.shift()}else{p.x+=dx/d*q;p.z+=dz/d*q;q=0}}
   const y=o.w.rotation,g=((o.giro-y.y+Math.PI)%6.2832+6.2832)%6.2832-Math.PI;y.y+=g*Math.min(1,dt*9);o.t=(o.t||0)+dt*8;o.w.userData.an.forEach(([a,k])=>a.rotation.x=Math.sin(o.t)*.42*k);
   if(!o.pasos.length)llega(o);ver(o)});
   if(!document.hidden){R.shadowMap.autoUpdate=false;if(!(++vivos%4)||!n)R.shadowMap.needsUpdate=true;R.render(sc,cam);const b=caja3();etiquetas(b.clientWidth,b.clientHeight)}
   if(!n){R.shadowMap.autoUpdate=true;return}}
  cuadro_=requestAnimationFrame(f)};cuadro_=requestAnimationFrame(f)}
 function llega(o){o.pasos=null;if(o.des==='casa')o.en='casa';else o.w.rotation.y=o.mira;o.w.userData.an.forEach(([a])=>a.rotation.x=0);const f=o.fin;o.fin=null;f?.()}
 const api={
 en:id=>gente.get(id)?.en,
 lleva(id,des){const o=gente.get(id);if(!o||o.fijo||o.pasos||(des==='casa'?o.en==='casa':o.en!=='casa'))return Promise.resolve(false);
  if(!o.w){o.w=persona(o.look,'anda',o.ac);o.w.position.set(o.hx,0,o.hz);mundo.add(o.w)}
  let p;if(des==='casa')p=[...o.camino].reverse();else{const k=ruta(o,des);if(!k)return Promise.resolve(false);p=k.p;o.camino=p;o.mira=k.mira;o.w.rotation.y=0}
  o.des=des;o.en=des==='casa'?'vuelve':des;return new Promise(ok=>{o.fin=()=>ok(true);if(quietos.matches||document.hidden||vista[0]==='a'){const u=p[p.length-1];o.w.position.set(u[0],0,u[1]);llega(o);pide()}else{o.pasos=p.slice(1);antes=performance.now();anda()}})},
 dice(id,t,clase=''){const o=gente.get(id);if(!o)return;const i=marcas.findIndex(m=>m.k==='globo'&&m.sigue===o.m);if(i>=0&&marcas[i].t===t)return;if(i>=0){marcas[i].e.remove();marcas.splice(i,1)}
  if(t){const e=document.createElement(clase==='duda'?'button':'div');e.className='et globo '+clase;e.textContent=t.length>120?t.slice(0,117)+'…':t;if(clase==='duda')e.dataset.duda=id;$('ets').append(e);marcas.push({k:'globo',t,e,f:o.m.f,sigue:o.m,v:o.m.v.clone()})}pide()},
 monta(l){if(!R)inicia();ultimo=l;const n=oscuro();sem=7;
  if(n!==night||!sc){night=n;sc=new T.Scene();sc.background=new T.Color(n?'#141619':'#dfe1e3');sc.environment=entorno();sol=new T.DirectionalLight(n?'#b9c9e6':'#fff8ef',n?.7:2.7);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0004;sol.shadow.normalBias=.02;sol.shadow.radius=5;sc.add(sol,sol.target);cielo=new T.HemisphereLight(n?'#9fb0c0':'#ffffff',n?'#3a3028':'#c9b79c',n?.5:.35);sc.add(cielo);R.toneMappingExposure=n?1.35:.82}
  if(mundo){sc.remove(mundo);mundo.traverse(o=>o.geometry?.dispose())}mundo=new T.Group();sc.add(mundo);manos=[];marcas=[];filas=[];
  const zs=plantilla(l.map(x=>x[0]).filter(a=>a.depto!=='Recepción')),cols=2,fl=Math.max(2,Math.ceil(zs.length/cols)),ZW=8.2,CW=4.6,PX=CW+2.0,PZ=1.6,filasMesa=Math.max(1,...zs.map(z=>Math.ceil(z[1].length/3))),ZD=4.9+filasMesa*2.1;
  W=cols*ZW+(cols-1)*PX+1.3;D=fl*ZD+(fl-1)*PZ+1.7;sala();zonas=[];rots=[];gente.forEach(o=>o.fin?.());gente=new Map();vivos=0;
  const S=[sol.shadow.camera,Math.max(W,D)*.8];S[0].left=S[0].bottom=-S[1];S[0].right=S[0].top=S[1];S[0].near=1;S[0].far=60;S[0].updateProjectionMatrix();sol.position.set(W*.95,17,D*.95);sol.target.position.set(W/2,0,D/2);
  for(let i=0;i<fl;i++){const g=new T.Group();mundo.add(g);filas.push({g,z:.40+i*(ZD+PZ)+ZD/2})}
  sucio=true;comunes(filas[0].g,filas[fl-1].g,W/2,CW,D);
  l.forEach(([p,c])=>{if(p.depto!=='Recepción')return;const f=persona(p.look,'anda',area('Común').c),x=comun.cx+.12,z=comun.q-.58;f.position.set(x,0,z);filas[fl-1].g.add(f);const m={k:'per',id:p.id,t:p.nombre,s:p.puesto,c,f:fl-1,d:'Común',v:new T.Vector3(x,1.98,z)};marcas.push(m);gente.set(p.id,{id:p.id,m,f,fijo:true})});
  let idx=0;zs.forEach(([d,pp],i)=>{const fi=Math.floor(i/cols),g=filas[fi].g,cx=.65+(i%cols)*(ZW+PX)+ZW/2,cz=filas[fi].z,A=area(d),col=mat(A.c,.8),alto=fi===0,hp=alto?2.35:1.15,x0=cx-ZW/2,x1=cx+ZW/2,z0=cz-ZD/2,z1=cz+ZD/2;
   if(fi)jardinera(filas[fi].g,cx-1.0,z0-.26,5.2);zonas.push({d,x0,x1,z0,z1,fi,xp:cx+1.9,carril:cx+({'Dirección':2.55,'Estudios':.62}[d]||1.9),izq:cx<W/2});
   /* suelo de nogal, alfombra con ribete del color del área */
   bx(g,ZW,.012,ZD,mNogal,cx,0,cz);bx(g,ZW-.70,.014,ZD-1.72,mat(A.c,.95),cx,.004,cz-.42);bx(g,ZW-.86,.018,ZD-1.88,mat(night?A.n:A.s,1),cx,.004,cz-.42);
   /* fondo de nogal; en la fila delantera, medio panel y vidrio para no tapar */
   if(alto)listones(g,cx,z0+.05,ZW,2.35);else{listones(g,cx,z0+.05,ZW,1.0);vidriera(g,cx,z0+.05,ZW,true,1.33,1.02)}bx(g,.10,alto?2.35:1.0,.12,col,x0+.12,.0,z0+.10);
   [x0,x1].forEach(x=>vidriera(g,x,cz,ZD,false));
   const dw=1.25,xp=cx+1.9,l1=xp-dw/2-x0,l2=x1-xp-dw/2;vidriera(g,x0+l1/2,z1,l1,true);vidriera(g,x1-l2/2,z1,l2,true);puerta(g,xp,z1,dw,A.c);
   mobiliario(g,d,cx,cz,ZW,ZD,alto);
   rots.push(rotulo(g,d,'#eef0f2',x0+.35,z1-.62,.80));
   const nm=Math.max(2,pp.length);for(let k=0;k<nm;k++){const fila=Math.floor(k/3),en=Math.min(3,nm-fila*3),x=cx+(k%3-(en-1)/2)*(en===3?2.35:2.9),z=z0+2.0+fila*2.1,p=pp[k],c=p&&l.find(q=>q[0].id===p.id)[1],w=c==='work';
    mesa(g,x,z,w,!!p,A.c);
    if(p){const pose=w?'work':idx%2?'pie':'sit';idx++;const f=persona(p.look,pose,A.c);if(pose==='pie'){f.position.set(x+.42,0,z+.72);f.rotation.y=.35;silla(g,x,z-.75)}else{f.position.set(x,0,z-.62);silla(g,x,z-.66)}g.add(f);const m={k:'per',id:p.id,t:p.nombre,s:p.puesto,c,f:fi,d,v:new T.Vector3(f.position.x,pose==='pie'?1.98:1.56,f.position.z)};marcas.push(m);gente.set(p.id,{id:p.id,m,f,look:p.look,ac:A.c,i,fi,x,z,hx:f.position.x,hz:f.position.z,hy:m.v.y,pie:pose==='pie',en:'casa'})}
    else silla(g,x,z-.55)}
   marcas.push({k:'dep',t:d,col:A.c,f:fi,d,v:new T.Vector3(x0+1.0,.02,z1-.12)})});
  zonas.push(comun);if(foco&&!zonas.some(z=>z.d===foco))foco=null;if(!['3d','planta'].includes(vista)&&!filas[+vista.slice(1)])vista='3d';
  $('ets').innerHTML='';const pon=m=>{const e=document.createElement(m.k==='per'?'button':'div');e.className='et '+m.k+(m.c?' '+m.c:'');e.textContent=m.t;if(m.s){const i=document.createElement('i');i.textContent=m.s;e.append(i)}if(m.col){e.style.background=m.col;e.dataset.z=m.t}if(m.id)e.dataset.id=m.id;$('ets').append(e);m.e=e};marcas.forEach(pon);
  $('msg').hidden=true;botones();pide()},
 color:d=>area(d).c,
 retrato(a){if(!R)return '';const s=new T.Scene();s.background=new T.Color(night?'#263033':'#d5d7d2');s.environment=sc.environment;const l=new T.DirectionalLight('#fff3e2',2.2);l.position.set(2,4,4);s.add(l,new T.HemisphereLight('#fff','#b9a88f',.6));const n=manos;manos=[];const p=persona(a.look,'pie',area(a.depto).c);manos=n;p.rotation.y=.28;s.add(p);const c=new T.PerspectiveCamera(20,1,.1,20);c.position.set(0,1.62,2.35);c.lookAt(0,1.555,0);
  const v=R.getSize(new T.Vector2()),q=R.getPixelRatio();R.setPixelRatio(1);R.setSize(312,312,false);R.render(s,c);const u=$('gl').toDataURL('image/png');R.setPixelRatio(q);R.setSize(v.x,v.y,false);dibuja();return u}};
 var ped=0;const pide=()=>{if(!ped)ped=requestAnimationFrame(()=>{ped=0;dibuja()})};
 const ord=m=>m.k==='globo'?0:m.k==='dep'?1:2;
 function dibuja(){if(!sc)return;gente.forEach(ver);const b=caja3(),w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(2,devicePixelRatio));R.setSize(w,h,false);
  const as=w/h,m3=vista==='3d',al=vista[0]==='a'?+vista.slice(1):-1;$('gl').className=m3?'':'fijo';filas.forEach((f,i)=>f.g.visible=al<0||i===al);
  if(m3){cam=persp;cam.aspect=as;const Z=foco&&zonas.find(z=>z.d===foco),B=Z?[Z.x0,Z.x1,Z.z0,Z.z1]:[0,W,0,D],ct=new T.Vector3((B[0]+B[1])/2,.6,(B[2]+B[3])/2),dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));let d=8;const es=[];[B[0],B[1]].forEach(x=>[B[2],B[3]].forEach(z=>es.push(new T.Vector3(x,0,z))));Z?es.push(new T.Vector3(B[0],2.0,B[2]),new T.Vector3(B[1],2.0,B[2])):es.push(new T.Vector3(0,AL,0),new T.Vector3(W,AL,0),new T.Vector3(0,AL,D));
   for(;d<220;d+=.25){cam.position.copy(ct).addScaledVector(dir,d);cam.lookAt(ct);cam.updateProjectionMatrix();cam.updateMatrixWorld();if(es.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.98&&q.y<(w<560?.76:.90)&&q.y>-(w<560?.80:.84)}))break}
   cam.position.copy(ct).addScaledVector(dir,d/zoom);cam.lookAt(ct)}
  else{cam=orto;const bw=W+1,bh=al<0?D+1:AL+1.1;let vw=bw,vh=bh/(al<0?.76:.82);if(vw/vh<as)vw=vh*as;else vh=vw/as;cam.left=-vw/2;cam.right=vw/2;cam.top=vh/2;cam.bottom=-vh/2;
   if(al<0){cam.up.set(0,0,-1);cam.position.set(W/2,40,D/2-(vh-bh)*.02);cam.lookAt(W/2,0,D/2-(vh-bh)*.02)}else{cam.up.set(0,1,0);const y=AL/2-.05;cam.position.set(W/2,y,D+20);cam.lookAt(W/2,y,0)}}
  $('ets').classList.toggle('corto',!foco&&al<0);rots.forEach(o=>o.visible=w>=760||!!(foco&&m3));cam.updateProjectionMatrix();cam.updateMatrixWorld();R.render(sc,cam);etiquetas(w,h)}
 function etiquetas(w,h){const m3=vista==='3d',al=vista[0]==='a'?+vista.slice(1):-1,Z=foco&&zonas.find(z=>z.d===foco);marcas.forEach(m=>{if(m.sigue)m.v.copy(m.sigue.v)});
  const pos=marcas.map(m=>{const p=m.v.clone();if(al<0&&!m3&&m.k==='per')p.z-=.55;if(al>=0&&m.k==='dep')p.y=-.62;const q=p.project(cam);return {m,x:(q.x+1)/2*w,y:(1-q.y)/2*h,on:(al<0||m.f===al)&&(!m3||!foco||(m.k==='dep'?m.d===foco:!!Z&&m.v.x>Z.x0-.3&&m.v.x<Z.x1+.3&&m.v.z>Z.z0-.3&&m.v.z<Z.z1+.5))&&!(m.k==='dep'&&al<0&&(w>=760||(foco&&m3)))&&!(m.k==='per'&&m3&&!foco&&w<760)}});
  pos.forEach(o=>o.m.e.hidden=!o.on);const caj=[];pos.filter(o=>o.on).sort((a,b)=>ord(a.m)-ord(b.m)||b.y-a.y).forEach(o=>{const aw=o.m.e.offsetWidth/2+3,ah=o.m.e.offsetHeight+3;o.x=Math.min(w-aw-4,Math.max(aw+4,o.x));for(let k=0;k<8;k++){const c=caj.find(c=>Math.abs(c.x-o.x)<c.aw+aw&&o.y>c.y-c.ah&&o.y-ah<c.y);if(!c)break;o.y=c.y-c.ah}caj.push({x:o.x,y:o.y,aw,ah})});
  pos.forEach(o=>{if(o.on)o.m.e.style.transform=`translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px) translate(-50%,-100%)`})}
 return api})();
/* ---------- Estado ---------- */
let consultas=null,cambios={},encargos=[],rutinas=null,db=null,abierta=null;
const BASE={puesto:'',depto:'General',mision:'',hace:'',nunca:'',entrega:'',ej:'',look:{skin:'#e0aa86',hair:'#5a3423',style:'bun',top:'#1f2327',shirt:'#f4f1ea',legs:'#1f2327',blazer:1,earrings:1}};
const ag=id=>({...BASE,id,...(EQUIPO.find(a=>a.id===id)||{}),...(cambios[id]||{})});
const equipo=()=>[...EQUIPO.map(a=>a.id),...Object.keys(cambios).filter(k=>!EQUIPO.some(a=>a.id===k))].map(ag).filter(a=>!a.baja);
const deptos=l=>{const m=new Map();l.forEach(a=>m.has(a.depto)?m.get(a.depto).push(a):m.set(a.depto,[a]));return [...m]};
const plantilla=l=>{const m=new Map([...(l.some(a=>a.depto==='Recepción')?[['Recepción',[]]]:[]),...['Dirección','Trabajo','Personal','Estudios'].map(d=>[d,[]])]);l.forEach(a=>m.has(a.depto)?m.get(a.depto).push(a):m.set(a.depto,[a]));return [...m]};
const rut=id=>rutinas&&cambios[id]?.rutina!==undefined||id==='recepcion'?{}:null;
const suyos=id=>encargos.filter(e=>e.agente===id),VIVO=36e5;
function estado(id){if(!rutinas)return ['off','Conectando…'];if(!rut(id))return ['off','Sin activar'];const l=suyos(id),u=l[0];
 if(l.some(e=>['cola','trabajando'].includes(e.estado)&&Date.now()-e.creado<VIVO))return ['work','Trabajando'];
 if(u?.estado==='fallo')return ['fail','No pudo con lo último'];
 return ['free',id==='recepcion'?'Te atiende':'Libre']}
/* De una tanda (lote) solo se enseña una pregunta cada vez */
const dudas=()=>{const v=new Set();return (consultas||[]).filter(c=>c.para==='arturo'&&c.estado==='abierta'&&!(c.lote&&(v.has(c.lote)||!v.add(c.lote))))};
const hora=d=>new Date(d).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
let visto='',visto3='';
let curro=new Set();
function pinta(){const l=equipo().map(a=>[a,...estado(a.id)]),n=l.filter(x=>x[1]==='work').length;
 const key=JSON.stringify(l.map(x=>[x[0].id,x[0].nombre,x[0].puesto,x[0].depto,x[1],x[2]]));
 if(key!==visto){visto=key;
  $('team').innerHTML=plantilla(l.map(x=>x[0])).map(([d,g])=>`<h2 style="--z:${escena.color(d)}">${esc(d)}</h2>`+(g.length?'':'<p class="vac">Dos puestos libres. Se cubren cuando decidas qué hay que llevar aquí.</p>')+g.map(a=>{const [,c,t]=l.find(x=>x[0].id===a.id);return `<button class="m" data-id="${esc(a.id)}"><span><b>${esc(a.nombre)}</b><small>${esc(a.puesto)}</small></span><span class="state ${c}">${t}</span></button>`}).join('')).join('');
  if(window.THREE)try{escena.monta(l.map(([a,c])=>[a,c]))}catch(e){console.error(e);$('msg').textContent='Este dispositivo no puede mostrar la vista 3D. El equipo está debajo.'}}
 if(rutinas)$('resumen').textContent=n?`${n} ${n===1?'persona trabajando':'personas trabajando'} ahora mismo`:'Todo el equipo está libre.';
 const du=dudas().length;if(du)$('resumen').textContent=du===1?'Una consulta espera tu respuesta':du+' consultas esperan tu respuesta';
 if(abierta)pintaEstado()}
function pintaEstado(){const [c,t]=estado(abierta);$('fs').className='state '+c;$('fs').textContent=t;$('tarea').placeholder=dudaDe(abierta)?'Contesta a '+ag(abierta).nombre:'Escribe a '+ag(abierta).nombre;pintaHilo()}
const situacion=e=>e.estado==='hecho'?'Terminado.':e.estado==='fallo'?'No ha podido.':Date.now()-e.creado>VIVO?'Sin respuesta. Vuelve a pedirlo.':e.estado==='trabajando'?'Trabajando en ello.':'Enviado.';
/* Resultado: texto con párrafos, listas, negrita y enlaces */
const linea=t=>esc(t).replace(/\[([^\][]+)\]\((https?:\/\/[^\s<>()*]+)\)|https?:\/\/[^\s<>()*]+[^\s<>()*.,;:]/g,(u,n,h)=>`<a href="${h||u}" target="_blank" rel="noopener noreferrer">${n||u}</a>`).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
function texto(t){let h='',ul=false;for(const x of String(t||'').split('\n')){const l=x.trim(),m=l.match(/^(?:[-*•]|\d+[.)])\s+(.*)/);if(ul&&!m){h+='</ul>';ul=false}if(!l)continue;if(m){if(!ul){h+='<ul>';ul=true}h+=`<li>${linea(m[1])}</li>`}else if(/^#{1,4}\s/.test(l))h+=`<h4>${linea(l.replace(/^#+\s*/,''))}</h4>`;else h+=`<p>${linea(l)}</p>`}return h+(ul?'</ul>':'')}
function verRes(e){$('rt').textContent=ag(e.agente).nombre||'Resultado';$('rs').textContent=hora(e.creado)+'. '+situacion(e);$('rq').textContent=e.nota||e.texto;$('rc').innerHTML=texto(e.resultado);$('resd').showModal();$('resd').scrollTop=0}
$('rx').onclick=()=>$('resd').close();$('resd').addEventListener('click',e=>{if(e.target===$('resd'))$('resd').close()});
/* ---------- Conversación con cada persona: lo que pide Arturo y lo que le contestan ---------- */
let hilo=null,vhilo='',enteros=new Set();
const dudaDe=id=>dudas().find(c=>c.de===id);
async function traeHilo(id){if(!window.datos?.hilo)return;try{const l=await window.datos.hilo(id);if(abierta!==id)return;hilo=l.sort((a,b)=>a.creado-b.creado)}catch(e){if(abierta!==id)return;if(!hilo)$('hilo').innerHTML='<p class="hnota">No se ha podido cargar la conversación. Prueba otra vez.</p>';return}pintaHilo()}
function globo(e){const m=String(e.texto||'').match(/^Es la RESPUESTA[\s\S]*?\nTU PREGUNTA: ([\s\S]*?)\nLA RESPUESTA: ([\s\S]*)$/),yo=t=>`<div class="bub yo">${esc(t)}</div>`,fin=['hecho','fallo'].includes(e.estado),r=String(e.resultado||'');
 let h=`<p class="hnota">${esc(hora(+e.creado))}${e.nota&&!m&&!/^Respuestas: /.test(e.nota)?'. '+esc(quien('recepcion'))+' le pasó tu encargo':''}</p>`;
 h+=m?`<div class="bub el">${texto(m[1])}</div>`+yo(m[2]):yo(e.nota||e.texto);
 if(fin&&r){const l=r.length>700&&!enteros.has(e.id);h+=`<div class="bub el">${l?`<div class="largo">${texto(r)}</div><button type="button" class="mas" data-mas="${esc(e.id)}">Leer entero</button>`:texto(r)}</div>`}
 else h+=`<div class="bub el va">${esc(situacion(e))}</div>`;return h}
function pintaHilo(){if(!abierta||!hilo)return;const d=dudaDe(abierta),k=JSON.stringify([abierta,hilo.map(e=>[e.id,e.estado,e.resultado,Date.now()-e.creado>VIVO]),d?.id,(consultas||[]).filter(c=>c.lote&&c.estado==='respondida').length,[...enteros]]);if(k===vhilo)return;const mas=vhilo.includes('"'+abierta+'"')&&k.split('"')[1]===vhilo.split('"')[1],b=$('hilo'),abajo=!mas||b.scrollHeight-b.scrollTop-b.clientHeight<120,top=b.scrollTop;vhilo=k;
 const o=d&&Array.isArray(d.opciones)?d.opciones.slice(0,4):[];
 const lt=(consultas||[]).filter(c=>c.lote&&c.de===abierta&&c.para==='arturo'&&c.estado==='respondida').map(c=>({t:+c.respondido||0,h:`<div class="bub el">${texto(c.texto)}</div><div class="bub yo">${esc(c.respuesta)}</div>`}));
 b.innerHTML=([...hilo.map(e=>({t:+e.creado,h:globo(e)})),...lt].sort((x,y)=>x.t-y.t).map(x=>x.h).join('')||(d?'':`<p class="hnota">Aún no habéis hablado. Escríbele o pulsa el micrófono.</p>`))+(d?`<div class="bub el">${texto(d.texto)}${o.length?`<div class="row">${o.map((x,i)=>`<button type="button" class="alt" data-op="${i}">${esc(x)}</button>`).join('')}</div>`:''}</div>`:'');
 b.scrollTop=abajo?b.scrollHeight:top}
$('hilo').addEventListener('click',async e=>{const m=e.target.closest('[data-mas]'),o=e.target.closest('[data-op]');if(m){enteros.add(m.dataset.mas);const t=$('hilo').scrollTop;pintaHilo();$('hilo').scrollTop=t}
 if(o){const d=dudaDe(abierta);if(d){$('hilo').querySelectorAll('[data-op]').forEach(b=>b.disabled=true);await responde(d,String(d.opciones[+o.dataset.op]))}}});
async function responde(d,t){const id=abierta;$('aviso').textContent='Un momento…';const ok=await contesta(d.id,t);if(abierta===id){$('aviso').textContent=ok?'':'No le ha llegado. Prueba otra vez.';if(!ok){vhilo='';pintaHilo()}traeHilo(id)}return ok}
function solapa(q){for(const x of ['chat','equipo','sobre']){$('f'+x).hidden=x!==q;$('t-'+x).setAttribute('aria-selected',x===q)}if(q==='chat')$('hilo').scrollTop=$('hilo').scrollHeight}
$('t-chat').onclick=()=>solapa('chat');$('t-sobre').onclick=()=>solapa('sobre');$('t-equipo').onclick=()=>solapa('equipo');
$('lista').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(b)verRes(encargos.find(x=>x.id===b.dataset.e))});
function pintaLista(){if(!encargos.length)return;$('lista').innerHTML=encargos.filter(e=>e.agente!=='recepcion'||e.estado!=='hecho').slice(0,25).map(e=>{const a=ag(e.agente).nombre||'';
  return `<li>${esc(e.nota||e.texto)}<small>${esc(a)}, ${esc(hora(e.creado))}. ${situacion(e)}</small>${e.resultado?`<button class="ver" data-e="${esc(e.id)}">${e.estado==='fallo'?'Ver qué ha pasado':'Leer resultado'}</button>`:''}</li>`}).join('')}
/* ---------- Asuntos ---------- */
let asuntos=null,aplaza=null;
const hoy=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'}),mas=n=>{const d=new Date(hoy()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const dia=f=>/^\d{4}-\d\d-\d\d$/.test(f||'')?new Date(f+'T12:00:00Z').toLocaleDateString('es-ES',{day:'numeric',month:'long',timeZone:'UTC'}):'';
function cuando(a){const h=hoy(),x=[];let ya=false;if(dia(a.limite)){ya=a.limite<=h;x.push(a.limite<h?'Venció el '+dia(a.limite):a.limite===h?'Vence hoy':'Vence el '+dia(a.limite))}
 if(a.estado==='espera')x.push('Esperando respuesta');if(dia(a.recordar)&&a.recordar>h)x.push('Te lo recuerdo el '+dia(a.recordar));return [x.join('. '),ya]}
function pintaAsuntos(){if(!asuntos)return;const o=a=>(a.estado==='espera'?'1':'0')+(a.limite||a.recordar||'9999'),ab=asuntos.filter(a=>a.estado!=='hecho').sort((a,b)=>o(a)<o(b)?-1:1),he=asuntos.filter(a=>a.estado==='hecho').sort((a,b)=>(b.cerrado||0)-(a.cerrado||0)).slice(0,30);
 $('asub').textContent=ab.length?'Lo que marcas como hecho no se te vuelve a avisar.':'No tienes nada pendiente.';
 $('abiertos').innerHTML=ab.map(a=>{const [t,ya]=cuando(a);return `<li data-a="${esc(a.id)}"><div><b>${esc(a.titulo)}</b>${a.paso?`<p>${esc(a.paso)}</p>`:''}${t?`<small class="${ya?'ya':''}">${esc(t)}</small>`:''}</div><div class="row"><button class="go" data-h="hecho">Hecho</button><button class="alt" data-h="tarde" aria-expanded="${aplaza===a.id}">Más tarde</button></div>${aplaza===a.id?`<div class="pos"><button class="alt" data-d="1">Mañana</button><button class="alt" data-d="7">En una semana</button><label>Otro día<input type="date" min="${mas(1)}" data-otro></label></div>`:''}</li>`}).join('');
 $('dhechos').hidden=!he.length;$('hechos').innerHTML=he.map(a=>`<li data-a="${esc(a.id)}"><div><b>${esc(a.titulo)}</b><small>${a.cerrado?'Cerrado el '+esc(hora(a.cerrado)):'Cerrado'}</small></div><div class="row"><button class="alt" data-h="abrir">Reabrir</button></div></li>`).join('')}
async function cambia(id,d,ok){if(!db){$('asav').textContent='No se puede guardar en esta vista.';return}try{await db.doc('asuntos/'+id).update(d);$('asav').textContent=ok}catch(e){$('asav').textContent='No se ha guardado. Prueba otra vez.'}}
const pospon=(id,f)=>{aplaza=null;pintaAsuntos();cambia(id,{recordar:f,avisos:0},'Te lo recuerdo el '+dia(f)+'.')};
$('asu').addEventListener('click',e=>{const b=e.target.closest('button'),id=e.target.closest('[data-a]')?.dataset.a;if(!b||!id)return;
 if(b.dataset.d)return pospon(id,mas(+b.dataset.d));
 if(b.dataset.h==='hecho')cambia(id,{estado:'hecho',cerrado:Date.now()},'Hecho. No se te vuelve a avisar.');
 if(b.dataset.h==='abrir')cambia(id,{estado:'pendiente',cerrado:null,avisos:0},'Vuelve a estar pendiente.');
 if(b.dataset.h==='tarde'){aplaza=aplaza===id?null:id;pintaAsuntos();document.querySelector(`[data-a="${CSS.escape(id)}"] [data-h=tarde]`)?.focus()}});
$('asu').addEventListener('change',e=>{if('otro' in e.target.dataset&&e.target.value>hoy())pospon(e.target.closest('[data-a]').dataset.a,e.target.value)});
$('nuevo').addEventListener('submit',async e=>{e.preventDefault();const t=$('n-t').value.trim(),c=Date.now();if(!t)return;if(!db){$('asav').textContent='No se puede guardar en esta vista.';return}
 try{await db.doc('asuntos/a'+c).set({titulo:t,area:'Personal',estado:'pendiente',limite:$('n-f').value,recordar:'',paso:'',avisos:0,creado:c});$('n-t').value=$('n-f').value='';$('asav').textContent='Apuntado.'}catch(x){$('asav').textContent='No se ha guardado. Prueba otra vez.'}});
/* ---------- Ficha ---------- */
const lin=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
function leer(){const a=ag(abierta);$('fn').textContent=a.nombre;$('fr').textContent=a.puesto+', '+a.depto;
 $('leer').innerHTML=`<div><h3>Su misión</h3><p>${esc(a.mision)}</p></div><div><h3>Qué hace</h3><ul>${lin(a.hace).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Qué no hace nunca</h3><ul>${lin(a.nunca).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Cómo entrega</h3><p>${esc(a.entrega)}</p></div>`}
const F=['nombre','mision','hace','nunca','entrega'];
function modo(ed){$('editar').hidden=!ed;$('editar').style.display=ed?'grid':'none';$('leer').style.display=ed?'none':'grid';$('bedit').hidden=ed;if(ed){const a=ag(abierta);F.forEach(f=>$('e-'+f).value=a[f])}}
function abre(id){abierta=id;const a=ag(id);$('fpic').innerHTML='';try{const i=new Image;i.alt='';i.style.cssText='display:block;width:104px';i.src=escena.retrato(a);$('fpic').append(i)}catch(e){}$('aviso').textContent='';$('tarea').value='';hilo=null;vhilo='';enteros.clear();$('hilo').innerHTML='<p class="hnota">Cargando…</p>';leer();modo(false);pintaEstado();if(!$('ficha').open)$('ficha').showModal();solapa('chat');$('hilo').focus({preventScroll:true});pintaCharlas();traeHilo(id)}
$('ets').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)abre(b.dataset.id)});
$('team').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)abre(b.dataset.id)});
$('cerrar').onclick=()=>$('ficha').close();
$('ficha').addEventListener('close',()=>{abierta=null});
$('ficha').addEventListener('click',e=>{if(e.target===$('ficha'))$('ficha').close()});
$('bedit').onclick=()=>modo(true);$('cancelar').onclick=()=>modo(false);
$('editar').addEventListener('submit',async e=>{e.preventDefault();if(!db){$('aviso').textContent='No se puede guardar en esta vista.';return}
 const id=abierta,d={};F.forEach(f=>d[f]=$('e-'+f).value.trim());
 try{const n={...(cambios[id]||{}),...d};await db.doc('equipo/'+id).set(n);cambios[id]=n;pinta();if(abierta===id){leer();modo(false);$('aviso').textContent='Instrucciones guardadas.'}}catch(x){$('aviso').textContent='No se han guardado. Prueba otra vez.'}});
async function lanzar(id,texto,nota,contexto){const c=Date.now(),e='e'+c+id;if(!db)return {enviado:false,guardado:false};
 try{await db.doc('encargos/'+e).set({agente:id,texto,nota:nota||'',contexto:contexto||'',estado:'cola',creado:c});return {enviado:true,guardado:true,id:e}}catch(x){return {enviado:false,guardado:false}}}
$('fenc').addEventListener('submit',async e=>{e.preventDefault();const id=abierta,a=ag(id),texto=$('tarea').value.trim();if(!texto)return;
 const d=dudaDe(id);$('enviar').disabled=true;let ok;
 if(d)ok=await responde(d,texto);else{$('aviso').textContent='Un momento…';ok=(await lanzar(id,texto)).enviado;if(abierta===id){$('aviso').textContent=ok?'':'No se ha enviado. Comprueba la conexión y prueba otra vez.';if(ok)await traeHilo(id)}}
 $('enviar').disabled=false;if(ok&&abierta===id){$('tarea').value='';$('hilo').scrollTop=$('hilo').scrollHeight}});
$('tarea').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();if(!$('enviar').disabled)$('fenc').requestSubmit()}});
/* ---------- Recepción ---------- */
const di=t=>{$('p-r').textContent=t;$('p-r').hidden=!t};
let espero='';
async function pedir(){const t=$('p-t').value.trim(),yo=ag('recepcion').nombre||'Recepción';if(!t||$('p-b').disabled)return;$('p-b').disabled=true;di('Se lo digo a '+yo+'…');
 const z=await lanzar('recepcion',t);if(z.enviado){espero=z.id;$('p-t').value='';di(yo+' lo está mirando. Puedes cerrar la app: te aviso si hace falta algo.')}else di('No se ha enviado. Comprueba la conexión y prueba otra vez.');
 $('p-b').disabled=false}
function sigue(){const e=espero&&encargos.find(x=>x.id===espero);if(!e||!['hecho','fallo'].includes(e.estado))return;espero='';di((ag('recepcion').nombre||'Recepción')+': '+e.resultado)}
$('pide').addEventListener('submit',e=>{e.preventDefault();pedir()});
$('p-t').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();pedir()}});
/* ---------- Consultas ---------- */
let vistas_=new Set(),cola=[],vdud='';
const quien=id=>equipo().find(a=>a.id===id)?.nombre||'Alguien';
function pintaDudas(){const l=dudas(),k=JSON.stringify(l.map(c=>c.id));document.querySelector('#tabs [data-t=asuntos]').dataset.n=l.length||'';
 if(k!==vdud){vdud=k;$('dudas').hidden=!l.length;const ya={};document.querySelectorAll('#ldudas textarea').forEach(t=>ya[t.id]=t.value);
  $('ldudas').innerHTML=l.map(c=>{const o=(Array.isArray(c.opciones)?c.opciones:[]).slice(0,4);return `<li data-c="${esc(c.id)}"><div><small>${esc(quien(c.de))}, ${esc(hora(+c.creado||Date.now()))}</small>${c.texto.length>180?`<div class="largo">${texto(c.texto)}</div>`:`<b>${esc(c.texto)}</b>`}</div>${o.length?`<div class="row">${o.map((x,i)=>`<button class="alt" data-o="${i}">${esc(x)}</button>`).join('')}</div>`:''}<form><label for="r-${esc(c.id)}">${o.length?'O escribe otra respuesta':'Tu respuesta'}<textarea id="r-${esc(c.id)}" rows="2" required></textarea></label><div class="row"><button class="go">Contestar</button><span class="note" role="status"></span></div></form></li>`}).join('');
  for(const i in ya){const t=$(i);if(t)t.value=ya[i]}}
 pintaCharlas()}
/* Lo que hablan los agentes entre ellos */
function charla(c){const e=c.de==='recepcion'&&!c.detalle&&!c.respuesta&&encargos.find(e=>e.id==='e'+String(c.id).slice(1)),r=c.detalle||c.respuesta||(e?situacion(e):'');
 return `<div class="par"><small>${esc(quien(c.de))} a ${esc(quien(c.para))}, ${esc(hora(+c.creado))}</small><div class="bub el">${texto(c.texto)}</div>${r?`<small class="b">${esc(quien(c.para))}</small><div class="bub otro">${texto(r)}${e&&e.resultado?`<button type="button" class="mas" data-e="${esc(e.id)}">Leer resultado</button>`:''}</div>`:''}</div>`}
let vcha='';
function pintaCharlas(){const l=(consultas||[]).filter(c=>c.para!=='arturo'&&c.de!=='arturo'),k=JSON.stringify([abierta,l,equipo().map(a=>a.nombre),l.map(c=>encargos.find(e=>e.id==='e'+String(c.id).slice(1))?.estado)]);if(k===vcha)return;vcha=k;
 $('sconv').hidden=!l.length;$('conv').innerHTML=l.slice(0,20).map(charla).join('');
 if(abierta){const m=l.filter(c=>c.de===abierta||c.para===abierta);$('fequipo').innerHTML=m.map(charla).join('')||'<p class="hnota">Aún no ha hablado con ningún compañero.</p>'}}
for(const i of ['conv','fequipo'])$(i).addEventListener('click',e=>{const b=e.target.closest('[data-e]'),x=b&&encargos.find(x=>x.id===b.dataset.e);if(x)verRes(x)});
async function contesta(id,txt){const c=dudas().find(x=>x.id===id),li=document.querySelector(`[data-c="${CSS.escape(id)}"]`);if(!c||!txt||li?.dataset.ya)return;const st=li.querySelector('.note');li.dataset.ya=1;li.querySelectorAll('button').forEach(b=>b.disabled=true);st.textContent='Se lo digo…';
 if(c.lote){const l=consultas.filter(x=>x.lote===c.lote),quedan=l.filter(x=>x.id!==id&&x.estado==='abierta').length;
  try{if(!quedan){const t=l.slice().sort((x,y)=>y.creado-x.creado).map(x=>`- ${x.texto}\n  RESPUESTA: ${x.id===id?txt:x.respuesta}\n  DATOS: ${x.contexto||''}`).join('\n');const z=await lanzar(c.de,'Arturo ya ha contestado a todas tus preguntas de esta tanda. Haz ahora lo que toque con cada una.\n'+t,'Respuestas: '+(c.titulo||'tanda terminada'));if(!z.enviado)throw 0}
   const d={estado:'respondida',respuesta:txt,respondido:Date.now()};await db.doc('consultas/'+id).update(d);consultas=consultas.map(x=>x.id===id?{...x,...d}:x);pintaDudas();vhilo='';pintaHilo();return true}
  catch(e){delete li.dataset.ya;li.querySelectorAll('button').forEach(b=>b.disabled=false);st.textContent='No se ha guardado. Prueba otra vez.';return false}}
 const z=await lanzar(c.de,`Es la RESPUESTA a una consulta tuya. Sigue donde lo dejaste, sin empezar de cero y sin volver a preguntar lo mismo.\nTU PREGUNTA: ${c.texto}\nLA RESPUESTA: ${txt}`,`Respuesta a «${c.texto}»: ${txt}`,c.contexto);
 if(z.enviado){try{await db.doc('consultas/'+id).update({estado:'respondida',respuesta:txt,respondido:Date.now()})}catch(e){st.textContent='Le ha llegado, pero no se ha podido cerrar aquí.'}return true}
 delete li.dataset.ya;li.querySelectorAll('button').forEach(b=>b.disabled=false);st.textContent='No le ha llegado. Prueba otra vez.';return false}
$('dudas').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const id=b.closest('[data-c]').dataset.c;contesta(id,String(dudas().find(c=>c.id===id)?.opciones?.[+b.dataset.o]||''))});
$('dudas').addEventListener('submit',e=>{e.preventDefault();contesta(e.target.closest('[data-c]').dataset.c,e.target.querySelector('textarea').value.trim())});
$('ets').addEventListener('click',e=>{const b=e.target.closest('[data-duda]');if(!b)return;const c=dudas().find(x=>x.de===b.dataset.duda);irA('asuntos');setTimeout(()=>document.querySelector(`[data-c="${CSS.escape(c?.id||'')}"]`)?.scrollIntoView({block:'center'}),60)});
/* ---------- Vida de la oficina: los paseos con texto son conversaciones reales ---------- */
const espera=s=>new Promise(r=>setTimeout(r,s*1000));let ocupado=false,prox=Date.now()+5000,uso=Date.now();['pointerdown','keydown','scroll'].forEach(n=>addEventListener(n,()=>uso=Date.now(),{passive:true}));
async function vida(){if(ocupado||document.hidden||!window.THREE||!escena.lleva)return;ocupado=true;try{
 const d=[...new Set(dudas().map(c=>c.de))].slice(0,4);
 for(const a of equipo()){const en=escena.en(a.id)||'';if(en.startsWith('recepcion:duda')||en.includes('duda')){if(!d.includes(a.id)){escena.dice(a.id,'');await escena.lleva(a.id,'casa')}}}
 for(const [i,id] of d.entries()){if(escena.en(id)==='casa')await escena.lleva(id,'recepcion:'+i+':duda');if((escena.en(id)||'').includes('duda'))escena.dice(id,quien(id)+' te pregunta','duda')}
 const c=cola.shift();if(c){const rec=c.de==='recepcion',m=rec?c.para:c.de,o=rec?'recepcion':c.para;if(escena.en(m)==='casa'&&await escena.lleva(m,rec?'recepcion:0':o)){escena.dice(c.de,c.texto);await espera(5);escena.dice(c.de,'');if(c.respuesta){escena.dice(o,c.respuesta);await espera(5);escena.dice(o,'')}await escena.lleva(m,'casa')}}
 else if(Date.now()>prox&&Date.now()-uso<3e5){const l=equipo().filter(a=>a.id!=='recepcion'&&estado(a.id)[0]!=='work'&&escena.en(a.id)==='casa'),a=l[Math.floor(Math.random()*l.length)];if(a&&await escena.lleva(a.id,'cafe')){await espera(4);await escena.lleva(a.id,'casa')}prox=Date.now()+45e3+Math.random()*3e4}
 }catch(e){console.error(e)}ocupado=false}
setInterval(vida,1500);window.oficina={dudas,quien,hay:()=>!!consultas,en:id=>escena.en?.(id)};
/* ---------- Pestañas del móvil ---------- */
const TABS=['oficina','asuntos','equipo','encargos','ajustes'];
/* Sin tocar la dirección al cambiar de pestaña: en la app instalada, iOS retira el permiso del micrófono si cambia el # */
function irA(h){const t=TABS.includes(h)?h:'oficina';document.body.dataset.tab=t;document.querySelectorAll('#tabs button').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)irA(b.dataset.t)});
const pestana=()=>irA(location.hash.slice(1));addEventListener('hashchange',pestana);window.irA=irA;pestana();
/* ---------- Datos ---------- */
$('asub').textContent='Cargando…';
addEventListener('oficina:dentro',()=>{const D=window.datos;db={doc:p=>{const [c,...i]=p.split('/'),f=d=>D.guarda(c,i.join('/'),d);return {set:f,update:f}}};
 const reciente=(a,b)=>(+b.creado||0)-(+a.creado||0);
 D.mira('equipo',l=>{cambios={};l.sort((a,b)=>(a.orden??99)-(b.orden??99)).forEach(({id,...d})=>cambios[id]=d);rutinas=[];pinta();pintaCharlas()},()=>{if(!rutinas)$('resumen').textContent='Sin conexión.'});
 D.mira('asuntos',l=>{asuntos=l;if(!document.activeElement?.matches('[data-otro]'))pintaAsuntos()},()=>{if(!asuntos)$('asub').textContent='No se han podido cargar los asuntos.'});
 D.mira('encargos',l=>{encargos=l.sort(reciente);sigue();pinta();pintaLista();pintaCharlas();if(abierta)traeHilo(abierta)});
 D.mira('consultas',l=>{const pri=!consultas;consultas=l.sort(reciente);consultas.slice().reverse().forEach(c=>{if(vistas_.has(c.id))return;vistas_.add(c.id);if(c.para!=='arturo'&&(!pri||Date.now()-c.creado<6e5))cola.push(c)});cola=cola.slice(-4);const n=dudas().length;if(navigator.setAppBadge)(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{});pintaDudas();pinta()})});
}
