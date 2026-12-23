import*as T from'three';import{vs,fs}from'./relief.js';import{ouvrir,preparer}from'./fiche.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,mod=(a,n)=>((a%n)+n)%n;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const D=JSON.parse($('#sacs').textContent).filter(b=>!b.r),N=D.length,sec=$('#defile'),st=$('.scene',sec),head=$('#head');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),NUIT=[.098,.043,.043];
D.forEach(b=>{b.bg=hex(b.c[0])});
/* descendre = avancer vers la droite : PAS hauteurs d'écran par sac, après une petite entrée */
const E=.25,PAS=.07;

/* la couleur du menu : posée sur le menu seul, et seulement quand elle change */
const tete=$('#head');let encDef='',encTous=false,encVue='';
function encre(c,t=encTous){encDef=c||encDef;encTous=t;const v=t?'#2a0f0d':encDef;if(v!==encVue){encVue=v;tete.style.setProperty('--hink',v)}}
function start(){
let R,Rb;try{R=new T.WebGLRenderer({canvas:$('#sacs3d'),alpha:true,antialias:true,powerPreference:'high-performance'});Rb=new T.WebGLRenderer({canvas:$('#rideau'),antialias:false,powerPreference:'high-performance'})}catch(e){root.classList.add('nogl');return}
R.outputColorSpace=Rb.outputColorSpace=T.LinearSRGBColorSpace;R.setClearColor(0,0);R.sortObjects=true;let pr=Math.min(devicePixelRatio||1,2);
/* ---------- le rideau */
const U={r:{value:new T.Vector2(1,1)},t:{value:0},a:{value:new T.Vector3},b:{value:new T.Vector3},k:{value:0},s:{value:0},o:{value:0},n:{value:0},w:{value:0},f:{value:0},l:{value:new T.Vector2(.5,.5)}};
const bs=new T.Scene,bc=new T.Camera,bm=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 v;uniform vec2 r,l;uniform float t,k,s,o,n,f,w;uniform vec3 a,b;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float pli(float x,float y,float q){x+=.05*sin(y*2.1+x*1.7+t*.23)+.02*sin(y*5.3-x*3.1);float w=sin(x*7.1+q)+.55*sin(x*15.7+1.3+q*.7+y*.5)+.26*sin(x*33.+y*1.1+2.1);return w;}
void main(){vec2 u=v;float as=r.x/r.y;float x=u.x*as,y=u.y;
 float sol=.135;float haut=smoothstep(sol-.0015,sol+.0015,y);
 // bord entre deux couleurs : la couture voyage avec le sac
 float e=1.12-1.24*k+.018*sin(y*9.+t*.6)+.01*sin(y*23.);float m=smoothstep(-.004,.004,u.x-e);float cou=exp(-abs(u.x-e)*42.)*smoothstep(0.,.05,k)*smoothstep(1.,.95,k)*(1.-w);
 vec3 c=mix(a,b,m);
 // ouverture : deux pans de nuit qui s'écartent
 float ou=abs(u.x-.5)-o*.62-.01*sin(y*8.+t);float nu=smoothstep(-.003,.003,ou)*(1.-step(.999,o));c=mix(c,vec3(${NUIT}),max(nu,n));cou=max(cou,exp(-abs(ou)*36.)*(1.-smoothstep(.85,1.,o)));
 float X=x+s*as*.9;if(nu>.5)X=x*(1.+o*1.6);
 float d=.006,g=(pli(X+d,y,0.)-pli(X-d,y,0.))/(2.*d)*.052;vec3 nn=normalize(vec3(-g,0.,1.));
 vec3 L=normalize(vec3(-.55+(l.x-.5)*.9,.35,.8));float di=max(dot(nn,L),0.);float sp=pow(max(dot(nn,normalize(L+vec3(0.,0.,1.))),.001),22.);
 float lu=.60+.54*di+sp*.05;
 lu*=mix(.78,1.,smoothstep(sol,sol+.16,y));lu*=1.-cou*.42;
 // sol
 float pr=clamp((sol-y)/sol,0.,1.);float cx=(u.x-.5)*as*1.1;float ls=(.84+.18*pr)*(1.-.30*exp(-pr*9.))+.08*exp(-cx*cx*2.);
 float q0=mix(ls,lu,haut);
 // projecteur
 float sx=(u.x-mix(.5,.32,f))*as,sy=u.y-.52;q0*=.86+.24*exp(-(sx*sx*.9+sy*sy*2.1));vec3 q=q0<1.?pow(c,vec3(1.+(1.-q0)*.95))*mix(q0,1.,.35):mix(c,vec3(1.,.985,.96),(q0-1.)*.75);
 q*=mix(1.,.86,n);q+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.026;gl_FragColor=vec4(q,1.);}`}));bs.add(bm);
/* ---------- les sacs */
const S=new T.Scene,C=new T.PerspectiveCamera(28,1,.1,80);C.position.z=10;const TL=new T.TextureLoader,VH=2*10*Math.tan(14*Math.PI/180);
const gf=new T.PlaneGeometry(1,1,innerWidth<760?72:112,innerWidth<760?72:112),ge=new T.PlaneGeometry(1,1);
const blanc=new T.DataTexture(new Uint8Array([150,150,150,255]),1,1);blanc.needsUpdate=true;
const mk=()=>{const u={m:{value:null},z:{value:blanc},d:{value:0},bg:{value:new T.Vector3},l:{value:new T.Vector2(-.4,.5)},o:{value:0},f:{value:0},ro:{value:1}};const me=new T.Mesh(gf,new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthTest:false,depthWrite:false,side:2}));me.frustumCulled=false;me.visible=false;S.add(me);return{me,u}};
const om=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float r=length(u);gl_FragColor=vec4(.05,.02,.02,o*(exp(-r*r*3.2)-.04)*step(r,1.));}'});
const cache=new Map;function tex(src){let t=cache.get(src);if(!t){t={ok:false};cache.set(src,t);t.p=new Promise(r=>{t.t=TL.load(src,x=>{x.colorSpace=T.NoColorSpace;x.anisotropy=8;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.needsUpdate=true;const fin=()=>{R.initTexture(x);t.ok=true;r()};x.image.decode?x.image.decode().then(fin,fin):fin()},undefined,r)})}return t}
const V='assets/vues/';
D.forEach((b,i)=>{Object.assign(b,mk());b.u.bg.value.set(...b.bg);b.om=new T.Mesh(ge,om.clone());b.om.visible=false;S.add(b.om);b.k=0;b.v.forEach(v=>v.f=V+(v.f||b.id+'-'+v.n))});
function front(b,big){const s=b.v[0].f;b.ts??=tex(s+(b.r===0?'.webp':'-s.webp'));b.tz??=tex(s+'-z.jpg');if(big)b.tb??=tex(s+'.webp');const m=b.tb?.ok?b.tb:b.ts;b.u.m.value=m.t;if(b.tz.ok)b.u.z.value=b.tz.t;return m.ok}
let W=1,H=1,vw=1,tall=false,G={};
const bas=$('.bas',st),nomA=$('#na'),nomB=$('#nb');
function fit(){W=st.clientWidth;H=st.clientHeight;tall=W/H<.95;vw=VH*W/H;const cle=W+'x'+H+'@'+pr;if(cle!==fit.cle){fit.cle=cle;R.setPixelRatio(pr);R.setSize(W,H,false);Rb.setPixelRatio(Math.min(1,pr));Rb.setSize(W,H,false);noms()}C.aspect=W/H;C.updateProjectionMatrix();U.r.value.set(W,H);const bt=(($('.b2',st).getBoundingClientRect().top-st.getBoundingClientRect().top)-14)/H,bo=Math.min(.725,bt);G=tall?{h:Math.min(.45,bo-.24)*VH,w:.84*vw,b:(.5-bo)*VH}:{h:.70*VH,w:.44*vw,b:-.385*VH}}
/* le nom géant : une seule ligne, calée sur la largeur */
const mes=document.createElement('canvas').getContext('2d');
function noms(){mes.font='400 100px "Bodoni Moda"';D.forEach(b=>{const w=mes.measureText(b.g).width;b.fs=Math.min(W*(tall?.92:.955)/w*100,H*(tall?.30:.66))});for(const e of[nomA,nomB])e.i=-1}
function nom(e,b,x,o,y){if(!b){e.hidden=true;return}e.hidden=false;if(e.i!==b){e.i=b;e.firstChild.textContent=b.g;e.style.color=b.c[1];e.style.fontSize=b.fs+'px'}e.style.transform=`translate3d(${x}px,${y}px,0)`;e.style.opacity=o}

let vit=0,ru=0,plis=0,carp=0,vu=-1,cou=[...D[0].bg];
let car=0,Yd=0,act=-1,mx=.5,my=.5,sx=0,sy=0,dg=null,intro=calm?1:0,hov=-1,ready=false,alt=0;
const top=()=>sec.offsetTop,rawY=()=>(scrollY-top())/H,toY=(y,smooth=true)=>scrollTo({top:top()+y*H,behavior:smooth&&!calm?'smooth':'instant'});
const yOf=i=>E+clamp(i,0,N-1)*PAS,put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const go=(i,smooth=true)=>toY(yOf(i),smooth);
function prix(e,b){e.textContent='';if(b.old){const s=document.createElement('s');s.textContent=b.old;e.append(s,' ')}e.append(b.prix)}
const bp=$('[data-prev]',st),bn=$('[data-next]',st);
function label(i,vite){const b=D[i];if(vite){act=i;st.style.setProperty('--ink',b.c[2]);encre(b.c[2]);put($('#bnum'),`${i+1} / ${N}`);return}vu=i;bas.style.setProperty('--d',i<act?-1:1);act=i;st.style.setProperty('--ink',b.c[2]);st.style.setProperty('--bg',b.c[0]);encre(b.c[2]);put($('#bnom'),b.nom);put($('#bmat'),b.mat);prix($('#bprix'),b);put($('#bnum'),`${i+1} / ${N}`);bp.setAttribute('aria-disabled',i===0);bn.setAttribute('aria-disabled',i===N-1);for(const e of $$('[data-r]',bas)){e.classList.remove('in');e.offsetWidth;e.classList.add('in')}}
/* un clic : tout le descriptif */
const fiche=i=>{const s=D[i].scr;ouvrir(D[i].id,s&&{left:s[0]-s[2]/2,top:s[1]-s[3]/2,width:s[2],height:s[3]})};
bp.addEventListener('click',()=>go(act-1));bn.addEventListener('click',()=>go(act+1));$('#choisir').addEventListener('click',()=>fiche(act));
addEventListener('keydown',e=>{const y=rawY();if(e.defaultPrevented||y<-.3||y>yOf(N)+.4||e.target.closest?.('input,#milo,dialog[open]'))return;const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();go(act+k)}});
addEventListener('fiche:defile',e=>{const i=D.findIndex(b=>b.id===e.detail);if(i>=0){go(i,false);Yd=yOf(i)}});
/* la main : tirer sur le côté fait la même chose que descendre */
const zone=$('#sacs3d'),at=e=>{const r=st.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const hit=(x,y)=>{let h=-1,z=-1e9;D.forEach((b,i)=>{const s=b.scr;if(s&&b.me.visible&&b.me.renderOrder>z&&Math.abs(x-s[0])<s[2]*.42&&Math.abs(y-s[1])<s[3]*.46){h=i;z=b.me.renderOrder}});return h};
zone.addEventListener('pointerdown',e=>{const[x,y]=at(e);dg={x,x0:x,y0:y,m:0,v:0,t:e.timeStamp,p:rawY()};zone.setPointerCapture(e.pointerId)});
zone.addEventListener('pointermove',e=>{const[x,y]=at(e);mx=x/W;my=y/H;if(!dg){if(e.pointerType==='mouse'){hov=hit(x,y);zone.style.cursor=hov<0?'grab':'pointer'}return}const dx=x-dg.x;dg.m=Math.max(dg.m,Math.hypot(x-dg.x0,y-dg.y0));dg.x=x;if(dg.m<6)return;const u=-dx/(W*(tall?.6:.34)),q=Math.max(1,e.timeStamp-dg.t)/1000;dg.t=e.timeStamp;dg.v=lerp(dg.v,u/q,.35);dg.p+=u*PAS;toY(clamp(dg.p,yOf(0),yOf(N-1)),false)});
const fin=e=>{const d=dg;dg=null;if(!d)return;if(d.m>6){const v=e.type==='pointercancel'||e.timeStamp-d.t>90?0:clamp(d.v,-14,14);if(e.type!=='pointercancel')go(Math.round((rawY()-E)/PAS+v*.2));return}const h=hit(...at(e));if(h>=0)h===act?fiche(h):go(h)};
zone.addEventListener('pointerup',fin);zone.addEventListener('pointercancel',fin);
let wt=0;st.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();toY(clamp(rawY()+clamp(e.deltaX,-120,120)/240*PAS,yOf(0),yOf(N-1)),false);clearTimeout(wt);wt=setTimeout(()=>go(Math.round((rawY()-E)/PAS)),140)},{passive:false});

const vis={v:false};new IntersectionObserver(e=>vis.v=e[e.length-1].isIntersecting).observe(st);
let prev=0,slow=0,bouge=0;addEventListener('scroll',()=>bouge=performance.now(),{passive:true});
function frame(now){requestAnimationFrame(frame);const dt=clamp((now-prev)/1000,0,.05);prev=now;if(!vis.v||document.hidden||!ready||root.classList.contains('fiche'))return;
 if(dt>.024)slow+=dt;else slow=Math.max(0,slow-dt*.5);if(slow>1.4&&pr>1){pr=Math.max(1,pr-.35);slow=-3;fit()}
 const Y=rawY();if(Y>-.55)intro=calm?1:clamp(intro+dt/1.9,0,1);Yd=calm?Y:damp(Yd,Y,8,dt);if(Math.abs(Yd-Y)<.0003)Yd=Y;
 // chaque sac marque un temps d'arrêt
 const q=clamp((Yd-E)/PAS,0,N-1),qi=Math.floor(q);{const pose=!dg&&now-bouge>130;const c=calm||pose?Math.round(q):lerp(qi+ss(.2,.8,q-qi),q,ru);car=calm?c:damp(car,c,pose?6:16,dt);if(Math.abs(car-c)<.0005)car=c}const r=Math.round(car);
 // lancé, le défilé devient un ruban ; arrêté, le sac du milieu reprend toute la place
 vit=damp(vit,dt?Math.abs(car-carp)/dt:0,9,dt);ru=calm?0:damp(ru,ss(4.5,10,vit),ru>ss(4.5,10,vit)?5:11,dt);plis+=(car-carp)*lerp(.5,.1,ru);carp=car;for(let j=0;j<3;j++)cou[j]=damp(cou[j],D[r].bg[j],3.5,dt);
 if(ru>.35){if(r!==act)label(r,true)}else if(r!==vu)label(r);
 sx=damp(sx,mx*2-1,4,dt);sy=damp(sy,1-my*2,4,dt);const t=calm?0:now/1000;
 const i0=Math.floor(car),k=ss(.12,.88,car-i0),nx=W*1.06,ne=ss(.45,1,intro),ny=-H*(tall?.255:.045)+(1-ne)*H*.12;
 {const A=D[i0].bg,B=D[Math.min(N-1,i0+1)].bg,m=j=>lerp(A[j],cou[j],ru),n=j=>lerp(B[j],cou[j],ru);U.a.value.set(m(0),m(1),m(2));U.b.value.set(n(0),n(1),n(2))}U.k.value=k;U.w.value=ru;U.s.value=plis;U.t.value=t;U.o.value=calm?1:io(clamp(intro/.75,0,1));U.l.value.set(sx*.5+.5,.5);
 const no=ne*(1-ss(.05,.6,ru));nom(nomA,D[i0],-k*nx-sx*W*.008,no,ny);nom(nomB,k>.001&&D[i0+1],(1-k)*nx-sx*W*.008,no,ny);bas.style.setProperty('--ru',1-ss(.1,.5,ru));bas.style.opacity=ne*(1-ss(yOf(N)+.42,yOf(N)+.75,Y));
 const lev=(o,s,b)=>Math.min(o.h,o.w/b.ar)*s;
 D.forEach((b,i)=>{const d=i-car,ad=Math.abs(d),sg=Math.sign(d);b.om.visible=false;if(ad>5){b.me.visible=false;b.scr=null;if(ad<9)front(b,false);return}
  if(!front(b,ad<1.6&&ru<.3)&&!b.tb?.ok){b.me.visible=false;return}b.k=calm?1:damp(b.k,1,5,dt);
  const e=ss(0,1,ad),s=lerp(lerp(1,tall?.62:.60,e)-Math.max(0,ad-1)*.09,tall?.66:.60,ru),h=lev(G,s,b),x0=lerp(sg*(Math.min(ad,1)*(tall?.60:.365)+Math.max(0,ad-1)*(tall?.4:.225)),d*(tall?.56:.25),ru)*vw,z=-ad*.35*(1-ru),rz=clamp(d,-1,1)*-.03;
  let x=x0,y=G.b+h/2+(tall?.02:.05)*VH*(1-e)+Math.max(0,G.h*s-h)*.30+Math.sin(t*1.05+i*1.7)*.022*(calm?0:1),ry=-clamp(d,-2,2)*.40,op=1-ss(lerp(tall?1.3:2.3,3,ru),lerp(tall?1.9:3.1,3.8,ru),ad),fo=e*.30*(1-ru);ry*=1-ru*.5;y+=ru*VH*(tall?.02:.06);
  if(intro<1){const p=clamp((intro-.34-.07*ad)/.5,0,1),w=1-Math.pow(1-p,3);y-=(1-w)*VH*.9*(1-e);x+=sg*(1-w)*vw*.6*e;ry-=(1-w)*(1-e)*1.1;op*=ss(0,.25,p)}
  b.hv=damp(b.hv||0,hov===i&&ad>.5?1:0,8,dt);y+=b.hv*.09;fo*=1-b.hv*.7;
  const me=b.me,u=b.u,moi=i===r;if(moi)ry+=sx*.16+Math.sin(t*.7)*.05*(calm?0:1);
  const wd=h*b.ar;me.visible=op*b.k>.004;u.o.value=op*b.k;u.f.value=clamp(fo,0,.85);u.d.value=1;me.position.set(x,y,z);me.scale.set(wd,h,Math.min(h,wd)*.26);me.rotation.set(-sy*.05*(moi?1:.3),ry,rz);u.l.value.set(-.35+sx*.45-ry*.9,.45+sy*.35);me.renderOrder=Math.round(-ad*100)+2000;
  const pz=10/(10-z);b.scr=[W/2+x*pz/vw*W,H/2-y*pz/VH*H,wd*pz/vw*W,h*pz/VH*H];
  if(op>.02){const o=b.om;o.visible=true;o.position.set(x,G.b-.015*VH,z);o.scale.set(wd*1.12,wd*(tall?.13:.12),1);o.material.uniforms.o.value=op*b.k*.42;o.renderOrder=me.renderOrder-1}});
 Rb.render(bs,bc);R.render(S,C)}
addEventListener('resize',()=>{const y=rawY(),h=H;fit();if(y>0&&y<yOf(N)+.5&&Math.abs(h-H)>1&&!tall)toY(y,false)});
fit();label(0);
/* le défilé se charge pendant qu'on regarde le film */
const lancer=()=>{const f=[0,1,2].map(i=>{front(D[i],i===0);return D[i].ts.p}).concat(D[0].tb.p,document.fonts.load('400 100px "Bodoni Moda"','AÉ'));Promise.race([Promise.all(f),new Promise(r=>setTimeout(r,5000))]).then(()=>{fit.cle='';fit();Yd=rawY();if(Yd>.4)intro=1;ready=true;root.classList.add('pret');/* toute la collection prête avant qu'on la parcoure */{let i=0;const f=()=>{if(i<N){front(D[i++],false);setTimeout(f,70)}};setTimeout(f,300);(window.requestIdleCallback||setTimeout)(preparer)}requestAnimationFrame(t=>{prev=t;frame(t)})})};
const g=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){g.disconnect();lancer()}},{rootMargin:'350% 0px'});g.observe(sec);
window.__def={go,fiche,toY,yOf,D,get car(){return car},get act(){return act},snap(){Yd=rawY();intro=1}};
}
start();

/* ================= la rotonde : quarante-quatre couvertures autour de vous ================= */
{const sec=$('#tous'),st=$('.rot',sec),an=$('.anneau',sec),to=$('.tour',sec),A=$$('.cv',to),tt=$('#tt'),col=Math.ceil(A.length/2);let W=1,H=1,w=1,h=1,Ra=1,P=1,off=0,vo=0,ys=0,dg=null,mx=0,rx=0,prev=0,mv=0;
const fit=()=>{W=st.clientWidth;H=st.clientHeight;const tall=W/H<.95;h=Math.min(H*(tall?.36:.41),W*(tall?.72:.3));w=h*.74;Ra=(w*1.045)/2/Math.tan(Math.PI/col);P=tall?Ra*1.55:Ra*1.3;st.style.setProperty('--w',w+'px');st.style.setProperty('--h',h+'px');st.style.perspective=P+'px';A.forEach((a,i)=>{const c=i>>1,b=i%2;a.style.transform=`translate(-50%,-50%) rotateY(${-c*360/col}deg) translate3d(0,${(b?.52:-.52)*h}px,${-Ra}px)`})};fit();addEventListener('resize',fit);
const v={v:false};new IntersectionObserver(e=>v.v=e[e.length-1].isIntersecting).observe(sec);
st.addEventListener('pointerdown',e=>{dg={x:e.clientX};mv=0});addEventListener('pointermove',e=>{if(!v.v)return;mx=e.clientX/W*2-1;if(!dg)return;const d=e.clientX-dg.x;dg.x=e.clientX;mv+=Math.abs(d);vo=-d/Ra*57.3*.9;off+=vo});const l=()=>dg=null;addEventListener('pointerup',l);addEventListener('pointercancel',l);
A.forEach(a=>{a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();if(mv>8)return;ouvrir(a.dataset.o,a.getBoundingClientRect())});a.addEventListener('focus',()=>{if(!a.matches(':focus-visible'))return;scrollTo({top:sec.offsetTop+H*1.2,behavior:'instant'});ys=1.2;off=(+a.dataset.k>>1)*360/col-1.2*TR;vo=0})});
const TR=120;
const f=n=>{requestAnimationFrame(f);const dt=clamp((n-prev)/1000,0,.05);prev=n;if(!v.v||document.hidden||root.classList.contains('fiche'))return;const y=(scrollY-sec.offsetTop)/H;ys=calm?y:damp(ys,y,7,dt);if(!dg){off+=vo;vo*=Math.exp(-4*dt);if(!calm&&Math.abs(vo)<.05)off+=dt*2.2}rx=damp(rx,mx,3,dt);
 const k=calm?+(ys>.3):io(clamp((ys+.15)/1.05,0,1)),ent=calm?1:ss(-.9,-.1,ys);
 to.style.transform=`translateZ(${lerp(-Ra*1.15,Ra*.98,k)}px) translateY(${lerp(H*.345,0,k)+(1-ent)*H*.5}px) rotateX(${lerp(-17,0,k)}deg) rotateY(${ys*TR+off+(calm?0:rx*4)}deg)`;
 tt.style.opacity=1-ss(.15,.5,k);tt.style.transform=`translateY(${-k*H*.25}px)`;tt.style.visibility=k>.5?'hidden':''};requestAnimationFrame(f)}

/* ================= le menu du haut ================= */
{const mur=$('.mur'),de=$('#defile'),ro=$('#tous'),film=$('#top');let alt=scrollY;const f=()=>{const y=scrollY,q=e=>{const r=e.getBoundingClientRect();return r.top<48&&r.bottom>48},d=q(de),t=q(ro);head.classList.toggle('sur',d||t);encre('',t);if(Math.abs(y-alt)>5||q(mur)){head.classList.toggle('cache',!d&&!t&&!q(film)&&(y>alt||q(mur)));alt=y}else if(d||t||q(film))head.classList.remove('cache');if(t&&y>ro.offsetTop+innerHeight*.35)head.classList.add('cache')};addEventListener('scroll',f,{passive:true});f()}

/* ================= notre catalogue ================= */
{const A=$$('#cat .cp'),F=$$('#filtres button'),L=[[41,30,27],[24,24,24,24],[27,30,41],[49,24,24],[19,19,19,19,19]];
/* chaque rangée a son rythme ; la dernière se remplit toujours */
const poser=()=>{const v=A.filter(a=>!a.hidden);let i=0,r=0;while(i<v.length){let l=L[r++%L.length];const n=v.length-i;if(n<l.length)l=Array(n).fill(98/n);else if(n-l.length===1)l=Array(Math.min(n,5)).fill(98/Math.min(n,5));l.forEach((w,j)=>v[i+j]?.style.setProperty('--b',w));i+=l.length}v.forEach(a=>a.b0=parseFloat(a.style.getPropertyValue('--b')));v.forEach((a,j)=>a.classList.toggle('large',v.length%2===1&&j===0))};
F.forEach(b=>b.addEventListener('click',()=>{F.forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.f,go=()=>{A.forEach(a=>a.hidden=f!==''&&a.dataset.r!==f);poser()};if(document.startViewTransition&&!calm)document.startViewTransition(go);else go()}));poser();
const o=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vu');o.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});A.forEach(a=>o.observe(a));
const rang=a=>A.filter(x=>!x.hidden&&x.offsetTop===a.offsetTop),large=(a,on)=>{if(innerWidth<761)return;const r=rang(a),n=r.length;if(n<2||!a.b0)return;const g=on?Math.min(13,(r.reduce((s,x)=>s+x.b0,0)-a.b0)*.3):0;r.forEach(x=>x.style.setProperty('--b',(x===a?x.b0+g:x.b0-g/(n-1)).toFixed(2)))};
A.forEach(a=>{a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&large(a,true));a.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&large(a,false));a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();ouvrir(a.dataset.o,a.getBoundingClientRect())});a.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=a.getBoundingClientRect();a.style.setProperty('--x',((e.clientX-r.left)/r.width-.5).toFixed(3));a.style.setProperty('--y',((e.clientY-r.top)/r.height-.5).toFixed(3))})})}
