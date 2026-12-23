(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const N=226,AR=16/9,UMAX=8.2,last=N-1;

/* ---------- table défilement -> image */
const MAP=[[0,0],[.3,0],[1.75,44],[2.1,52],[2.75,62],[3.35,77],[4,106],[4.7,117],[5.25,135],[5.9,141],[7.5,225],[8.2,225]];
function frameAt(u){
  if(calm.matches)return u<1.2?0:u<3.2?62:u<4.9?117:u<6.2?137:225;
  for(let i=1;i<MAP.length;i++)if(u<=MAP[i][0]){const[a,fa]=MAP[i-1],[b,fb]=MAP[i],x=clamp((u-a)/(b-a),0,1);return fa+(fb-fa)*(.45*x+.55*x*x*(3-2*x))}
  return last}
/* ---------- cadrages */
const WIDE=[[0,.47],[30,.5],[50,.55],[70,.5],[117,.5],[135,.48],[183,.48],[205,.55]];
const TALL=[ // image, centre x, part de largeur visible, centre y, bord fondu
  [0,.5,.86,.56,.0],[3,.5,.86,.56,.0],[15,.5,.2,.5,0],[32,.6,.2,.5,0],[46,.665,.42,.40,.2],[52,.675,.44,.38,.22],[62,.675,.44,.38,.22],[67,.6,.2,.5,.1],[74,.5,.2,.5,.1],
  [80,.5,.2,.5,.1],[117,.5,.2,.5,.1],[121,.5,.2,.5,.1],[130,.49,.2,.5,.1],[137,.47,.56,.58,.08],[183,.49,.56,.58,.08],[204,.56,.5,.60,.08],[225,.625,.5,.60,.08]];
function row(T,f){if(f<=T[0][0])return T[0].slice(1);for(let i=1;i<T.length;i++)if(f<=T[i][0]){const t=ss(T[i-1][0],T[i][0],f);return T[i].slice(1).map((v,k)=>lerp(T[i-1][k+1],v,t))}return T[T.length-1].slice(1)}

/* ---------- chargement des images fixes */
const url=(i,k)=>`assets/frames/${k}/${String(i).padStart(3,'0')}.jpg`;
const S=new Array(N),L=new Map(),fade=new Map();
const queue=[],seen=new Set(),add=i=>{if(i<N&&!seen.has(i)){seen.add(i);queue.push(i)}};
[0,62,117,137,183,225].forEach(add);for(const st of[16,8,4,2,1])for(let i=0;i<N;i+=st)add(i);
let busy=0,dirty=true;
function pump(){while(busy<6&&queue.length){const i=queue.shift(),im=new Image;busy++;im.onload=()=>{S[i]=im;done()};im.onerror=done;im.src=url(i,'s')}}
function done(){busy--;dirty=true;pump()}
const near=i=>{for(let d=0;d<N;d++){if(S[i-d])return S[i-d];if(S[i+d])return S[i+d]}return null};
let wantL=-1;
function sharp(i){if(L.has(i)||wantL===i)return;wantL=i;const im=new Image;im.src=url(i,'l');im.decode().then(()=>{L.set(i,im);fade.set(i,performance.now());while(L.size>12){const k=L.keys().next().value;L.delete(k);fade.delete(k)}dirty=true}).catch(()=>{}).finally(()=>{if(wantL===i)wantL=-1})}

/* ---------- dessin */
const stage=$('#stage'),cv=$('#film'),cx=cv.getContext('2d',{alpha:false});
let W=1,H=1,tall=false;
/* téléphone : le sac se cale entre le titre et le bouton, au début comme à la fin */
let zone=[null,null];
function zones(){if(!tall){zone=[null,null];return}const o=stage.getBoundingClientRect().top,z=(a,b)=>{const h=$(a).getBoundingClientRect().bottom-o+10,k=$(b).getBoundingClientRect().top-o-10;return k-h>90?[h,k]:null};zone=[z('#top .c-row','#play'),z('#fin .s','#back')];dirty=true}
document.fonts?.ready.then(()=>zones());
function size(){const r=stage.getBoundingClientRect();W=r.width;H=r.height;tall=innerWidth<=760||W/H<.9;const d=Math.min(devicePixelRatio||1,2,2200/Math.max(W,H));cv.width=Math.round(W*d);cv.height=Math.round(H*d);cx.setTransform(cv.width/W,0,0,cv.height/H,0,0);cx.imageSmoothingQuality='high';dirty=true;zones()}
const strip=document.createElement('canvas'),sx=strip.getContext('2d',{willReadFrequently:false}),soft=document.createElement('canvas'),fx=soft.getContext('2d');
function gapV(im,x,w,y0,y1,e0,e1,top){ // haut / bas
  strip.width=14;strip.height=1;const ih=im.naturalHeight,iw=im.naturalWidth;
  sx.drawImage(im,0,top?0:ih-5,iw,5,0,0,14,1);
  if(y1-y0>.5)cx.drawImage(strip,.5,0,13,1,x,y0-1,w,y1-y0+2);
  if(e1-e0>1){soft.width=14;soft.height=64;fx.drawImage(strip,0,0,14,1,0,0,14,64);fx.globalCompositeOperation='destination-in';const g=fx.createLinearGradient(0,top?0:64,0,top?64:0);g.addColorStop(0,'#000');g.addColorStop(.35,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(0,0,14,64);fx.globalCompositeOperation='source-over';cx.drawImage(soft,.5,0,13,64,x,e0,w,e1-e0)}}
function gapH(im,y,h,x0,x1,e0,e1,left){
  strip.width=1;strip.height=14;const ih=im.naturalHeight,iw=im.naturalWidth;
  sx.drawImage(im,left?0:iw-5,0,5,ih,0,0,1,14);
  if(x1-x0>.5)cx.drawImage(strip,0,.5,1,13,x0-1,y,x1-x0+2,h);
  if(e1-e0>1){soft.width=64;soft.height=14;fx.drawImage(strip,0,0,1,14,0,0,64,14);fx.globalCompositeOperation='destination-in';const g=fx.createLinearGradient(left?0:64,0,left?64:0,0);g.addColorStop(0,'#000');g.addColorStop(.35,'rgba(0,0,0,.72)');g.addColorStop(1,'rgba(0,0,0,0)');fx.fillStyle=g;fx.fillRect(0,0,64,14);fx.globalCompositeOperation='source-over';cx.drawImage(soft,0,.5,64,13,e0,y,e1-e0,h)}}
function place(f){
  if(tall){let[c,sh,cy,ed]=row(TALL,f);const q=clamp(W/H-.47,0,.16)*ss(140,210,f);sh+=q;cy+=q*.45;
    const cale=(z,k,max)=>{if(!z||k<=0)return;const g=z[1]-z[0];sh=lerp(sh,Math.min(max,Math.max(sh,W*.9/(g*AR))),k);cy=lerp(cy,(z[0]+z[1])/2/H,k)};cale(zone[0],1-ss(3,15,f),1);cale(zone[1],ss(190,215,f),.95);
    const s=Math.max(sh,W/(H*AR)),w=W/s,h=w/AR;
    return{w,h,x:clamp(W/2-c*w,W-w,0),y:clamp(cy*H-h/2,0,Math.max(0,H-h)),ed}}
  const c=row(WIDE,f)[0],k=W/H>AR?Math.max(1-ss(3,14,f),ss(206,222,f)):0,ch=Math.max(H,W/AR),h=lerp(ch,H,k),w=h*AR;
  return{w,h,x:w>=W?clamp(W/2-c*w,W-w,0):(W-w)/2,y:(H-h)/2,ed:0}}
const rimFrame=f=>f<15?0:f>=128&&f<=188?183:clamp(Math.round(f),0,last);
let sharpA=0;
function draw(f,now,still){
  const p=place(f),a=Math.floor(f),t=f-a,A=near(a);if(!A)return;
  cx.globalAlpha=1;cx.drawImage(A,p.x,p.y,p.w,p.h);
  const B=S[Math.min(a+1,last)];if(t>.01&&B&&B!==A){cx.globalAlpha=t;cx.drawImage(B,p.x,p.y,p.w,p.h)}
  let rim=near(rimFrame(f)),more=false;
  if(still){const i=Math.round(f),im=L.get(i);if(im){const o=calm.matches?1:clamp((now-Math.max(fade.get(i),restAt+120))/300,0,1);cx.globalAlpha=o;cx.drawImage(im,p.x,p.y,p.w,p.h);if(o<1)more=true}}
  cx.globalAlpha=1;
  const e=p.ed*p.h;
  if(p.y>.5||e>1&&p.y>0)gapV(rim,p.x,p.w,0,p.y,p.y,p.y+Math.max(e,p.h*.05),true);
  if(p.y+p.h<H-.5)gapV(rim,p.x,p.w,p.y+p.h,H,p.y+p.h-Math.max(e,p.h*.05),p.y+p.h,false);
  if(p.x>.5){gapH(rim,p.y,p.h,0,p.x,p.x,p.x+p.w*.06,true);gapH(rim,p.y,p.h,p.x+p.w,W,p.x+p.w*.94,p.x+p.w,false)}
  // l'impulsion qui file sur le fil
  if(!calm.matches){const v=ss(100,108,f)*(1-ss(117,119,f));if(v>0){const q=(now/1700)%1,z=1/(1+9*q),r=.2*z*p.h,y=p.y+p.h*(VY+(1.05-VY)*z),x=p.x+p.w*.5;
    cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=v*Math.min(1,8*q,5*(1-q))*.9;cx.translate(x,y);cx.scale(.36,1);const g=cx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(255,232,190,1)');g.addColorStop(.22,'rgba(255,176,64,.8)');g.addColorStop(1,'rgba(255,150,40,0)');cx.fillStyle=g;cx.fillRect(-r,-r,2*r,2*r);cx.restore();more=true}}
  return more}
const VY=.53;

/* ---------- état et boucle */
const top=$('#top'),pieces=$('#pieces'),head=$('#head'),copies=$$('.copy').map(e=>({e,a:+e.dataset.a,b:+e.dataset.b})),chs=$$('.head nav [data-ch]'),vbot=$('#vbot'),vout=$('#vout'),fin=$('#fin');
let vh=1,u=0,lastF=-1,restAt=0,prev=0,stillWas=false;
const measure=()=>{vh=stage.offsetHeight||innerHeight;size()};
const T0=()=>top.offsetTop,rawU=()=>(scrollY-T0())/vh;
function ui(uu,f){
  const live=clamp(uu,0,9);
  for(const c of copies){const on=live>=c.a&&live<c.b;if(on!==c.on){c.on=on;c.e.classList.toggle('on',on);c.e.inert=!on}}
  fin.style.opacity=live>8.2?clamp(1-(live-8.2)/.035,0,1):'';fin.style.transition=live>8.2?'none':'';
  const v=Math.max(ss(80,100,f)*(1-ss(118,124,f)),tall?ss(44,54,f)*(1-ss(64,70,f)):0);vbot.style.opacity=v;vout.style.opacity=clamp((live-8.2)/.3,0,1);
  const ch=live>=1.4&&live<3.05?0:live>=3.05&&live<4.95?1:live>=4.95&&live<8.4?2:-1;
  chs.forEach((a,i)=>i===ch?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  }
function tick(now){
  const dt=Math.min(.05,(now-prev)/1000);prev=now;
  step(now);
  const target=rawU();if(target<-1.5&&u<-1.5){u=target;ui(-1,0);requestAnimationFrame(tick);return}u=calm.matches?target:u+(target-u)*(1-Math.exp(-9*dt));if(Math.abs(target-u)<.0004)u=target;
  const f=frameAt(clamp(u,0,UMAX));
  if(Math.abs(f-lastF)>.002){lastF=f;restAt=now;dirty=true}
  const still=calm.matches||now-restAt>120;if(still!==stillWas){stillWas=still;dirty=true}
  if(u>-1.2&&u<9.3){if(still)sharp(Math.round(f));if(dirty){dirty=!!draw(f,now,still)}}
  ui(u,f);requestAnimationFrame(tick)}

/* ---------- défilement joué */
let run=null;const go=y=>scrollTo({top:y,behavior:'instant'});
const PT=[[0,0],[2.9,1.95],[4.7,2.7],[6,3.7],[7.9,4.6],[8.8,5.2],[10.2,5.85],[12.3,7.3],[13,7.8]];
const SL=PT.map((p,i)=>{if(!i||i===PT.length-1)return 0;const a=(p[1]-PT[i-1][1])/(p[0]-PT[i-1][0]),b=(PT[i+1][1]-p[1])/(PT[i+1][0]-p[0]);return 2*a*b/(a+b)});
function story(t){t=clamp(t,0,13);let i=1;while(i<PT.length-1&&t>PT[i][0])i++;const[a,ya]=PT[i-1],[b,yb]=PT[i],h=b-a,x=(t-a)/h,x2=x*x,x3=x2*x;return(2*x3-3*x2+1)*ya+(x3-2*x2+x)*h*SL[i-1]+(3*x2-2*x3)*yb+(x3-x2)*h*SL[i]}
function when(v){let a=0,b=13;for(let i=0;i<40;i++){const m=(a+b)/2;story(m)<v?a=m:b=m}return a}
function step(now){if(!run)return;run.t0??=now;const s=(now-run.t0)/1000;
  if(run.kind==='story'){const t=run.dir>0?run.from+s:run.from-s*1.2,end=run.dir>0?t>=13:t<=0;go(T0()+(end?(run.dir>0?7.8:0):story(t))*vh);if(end)stop(true)}
  else{const x=clamp(s/run.d,0,1),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;go(lerp(run.a,run.b(),e));if(x>=1)stop(true)}}
function stop(ok){const r=run;run=null;if(ok&&r&&r.done)r.done()}
function play(dir,key){const end=()=>{if(key)setTimeout(()=>$(dir>0?'#back':'#play').focus({preventScroll:true}),450)};
  if(calm.matches){go(T0()+(dir>0?7.8:0)*vh);end();return}run={kind:'story',dir,from:when(clamp(rawU(),0,7.8)),done:end}}
function glide(b,done){if(calm.matches){go(b());done&&done();return}const a=scrollY;run={kind:'g',a,b,d:clamp(Math.abs(b()-a)/vh*.52,.7,3.6),done}}
for(const ev of['wheel','touchstart','pointerdown'])addEventListener(ev,()=>stop(),{passive:true,capture:true});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape','Tab'].includes(e.key))stop()},true);
function fermoir(b,dir){const s=$('i',b);let k=0,g=null,occ=false;const set=v=>{k=Math.max(0,Math.min(1,v));const f=Math.round((dir>0?k:1-k)*15);s.style.backgroundPosition=(f%4)/3*100+'% '+(f/4|0)/3*100+'%'};set(0);
const aller=(v,fin)=>{const a=k,t0=performance.now(),d=120+420*Math.abs(v-a);const t=n=>{const x=Math.min(1,(n-t0)/d);set(a+(v-a)*(1-Math.pow(1-x,3)));x<1?requestAnimationFrame(t):fin&&fin()};requestAnimationFrame(t)};
const partir=key=>{if(occ)return;occ=true;aller(1,()=>{b.classList.add('clac');navigator.vibrate?.(18);setTimeout(()=>{play(dir,key);setTimeout(()=>{occ=false;b.classList.remove('clac');set(0)},2600)},240)})};
b.addEventListener('pointerdown',e=>{if(occ)return;g={x:e.clientX,y:e.clientY,m:0};b.setPointerCapture(e.pointerId)});b.addEventListener('pointermove',e=>{if(!g||occ)return;const d=Math.hypot(e.clientX-g.x,e.clientY-g.y);g.m=Math.max(g.m,d);if(d>5)set(d/130)});
b.addEventListener('pointerup',()=>{if(!g)return;const m=g.m;g=null;b.gl=m>5;if(b.gl){if(k>.45)partir(false);else aller(0)}});b.addEventListener('pointercancel',()=>{g=null;aller(0)});b.addEventListener('click',e=>{if(b.gl){b.gl=false;return}partir(!e.detail)})}
fermoir($('#play'),1);fermoir($('#back'),-1);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey)return;e.preventDefault();const key=!e.detail,id=a.getAttribute('href');
  if(a.dataset.u!==undefined)glide(()=>T0()+ +a.dataset.u*vh);
  else{const el=$(id);glide(()=>el.getBoundingClientRect().top+scrollY,()=>{if(id==='#pieces'&&key)$('#list button').focus({preventScroll:!tall})})}});

/* ---------- les pièces */
const P=/*PARTS*/[{"n":"01","t":"Rabat","d":"Il recouvre tout le haut du sac et descend jusqu'au fermoir.","f":"rabat","b":[11.42,49.07,21.91,28.9]},{"n":"02","t":"Plaque","d":"Le cadre doré du fermoir, posé sur la patte du rabat.","f":"plaque","b":[10.9,76.06,2.57,5.75]},{"n":"03","t":"Fermoir tournant","d":"Un quart de tour, et le rabat est tenu.","f":"fermoir","b":[21.69,68.72,5.92,6.15]},{"n":"04","t":"Passepoil","d":"Le liseré qui dessine le contour du sac.","f":"passepoil","b":[25.33,61.44,11.98,23.94]},{"n":"05","t":"Façade","d":"Le grand panneau de devant, piqué sur tout le bord.","f":"facade","b":[29.02,40.74,14.84,31.15]},{"n":"06","t":"Doublure","d":"L'intérieur du sac, dans un ton plus clair.","f":"doublure","b":[38.8,32.41,18.79,31.08]},{"n":"07","t":"Soufflet","d":"Il donne au sac son épaisseur, sur les côtés et dessous.","f":"soufflet","b":[46.99,26.32,18.94,30.56]},{"n":"08","t":"Dos","d":"Le panneau arrière, dans la continuité du rabat.","f":"dos","b":[57.78,20.77,15.44,27.71]},{"n":"09","t":"Bandoulière","d":"À l'épaule ou en bandoulière.","f":"bandouliere","b":[37.72,15.74,13.06,26.39]},{"n":"10","t":"Boucle","d":"Elle règle la longueur de la bandoulière.","f":"boucle","b":[47.43,33.73,2.34,4.37]},{"n":"11","t":"Œillets","d":"La bandoulière passe dedans.","f":"oeillets","b":[24.96,32.01,14.1,8.53]},{"n":"","t":"Pieds de fond","d":"Ils gardent le cuir au-dessus de la table.","f":"pieds","b":[46.73,61.51,13.32,7.8]}]/*END*/;
const view=$('#view'),pic=$('#pic'),list=$('#list'),ext=$$('.ext');let sel=-1,hov=-1,PV={};
P.forEach((p,i)=>{const im=new Image;im.className='cut';im.alt='';im.loading='lazy';im.decoding='async';im.src=`assets/parts/${p.f}.webp`;im.style.cssText=`left:${p.b[0]}%;top:${p.b[1]}%;width:${p.b[2]}%;height:${p.b[3]}%`;pic.append(im);p.im=im;
  const li=document.createElement('li');li.innerHTML=`<button aria-pressed="false"><i>${p.n||''}</i><span>${p.t}</span><span class="d"><span>${p.d}</span></span></button>`;list.append(li);const b=p.bt=li.firstChild;
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover(i)});b.addEventListener('pointerleave',()=>hover(-1));
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))hover(i)});b.addEventListener('blur',()=>hover(-1));
  b.addEventListener('click',()=>choisir(i))});
/* la fiche en 3D s'ouvre si elle est là ; sinon la pièce s'agrandit sur place */
function choisir(i){if(i<0)return pick(-1);const r=P[i].im.getBoundingClientRect(),v=view.getBoundingClientRect();if(!dispatchEvent(new CustomEvent('piece:sortir',{cancelable:true,detail:{i,r:v.bottom<60?null:r}}))){sel=-1;hov=-1;paint();return}pick(i===sel?-1:i)}
addEventListener('piece:fermee',e=>{const b=P[e.detail]?.bt;b?.focus({preventScroll:true});hov=-1;paint()});
function paint(){const l=sel>=0?sel:hov,both=hov>=0?hov:sel;P.forEach((p,i)=>{p.im.classList.toggle('on',i===both||i===sel);p.bt.setAttribute('aria-pressed',i===sel)});view.classList.toggle('lit',l>=0);pieces.classList.toggle('zoom',sel>=0)}
function hover(i){if(i!==hov){hov=i;paint()}}
function pick(i){sel=i;paint();move()}
const CX=/*CX*/0.421/*END*/,SPAN=/*SPAN*/0.653/*END*/;
function lay(){const w=view.clientWidth,h=view.clientHeight;let pw,ph,x,y;
  if(tall){pw=Math.max(w/SPAN,0);ph=pw/AR;if(ph<h*.94&&pw*SPAN<=w){}x=w/2-CX*pw;y=(h-ph)/2}
  else{ph=h;pw=h*AR;y=0;x=pw>=w?w-pw:(w-pw)*.35}
  PV={w,h,pw,ph,x,y};pic.style.cssText=`left:0;top:0;width:${pw}px;height:${ph}px;transform:${pic.style.transform||''}`;
  const gap=!tall&&pw<w||tall&&ph<h;base.style.maskImage=base.style.webkitMaskImage=!gap?'':tall?'linear-gradient(transparent,#000 10%,#000 90%,transparent)':'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)';
  ext.forEach((e,i)=>{e.style.display=!tall&&pw<w?'block':'none';e.style.cssText+=i?`;left:${x+pw*.94}px;right:0`:`;left:0;width:${x+pw*.06}px`});move(true)}
function move(now){const v=PV;let s=1,x=v.x,y=v.y;
  if(sel>=0){const[l,t,w,h]=P[sel].b.map(k=>k/100),fw=tall?.74:.42,fh=tall?.60:.50;s=clamp(Math.min(fw*v.w/(w*v.pw),fh*v.h/(h*v.ph)),1.15,tall?3.2:2.6);
    x=v.w*(tall?.5:.42)-(l+w/2)*v.pw*s;y=v.h*(tall?.56:.52)-(t+h/2)*v.ph*s;
    if(v.pw*s>=v.w)x=clamp(x,v.w-v.pw*s,0);if(v.ph*s>=v.h)y=clamp(y,v.h-v.ph*s,0)}
  if(now)pic.style.transition='none';pic.style.transform=`translate(${x}px,${y}px) scale(${s})`;if(now){pic.offsetWidth;pic.style.transition=''}}
const base=$('#base');
function hit(e){const r=pic.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;let k=-1,m=1e9;P.forEach((p,i)=>{const[l,t,w,h]=p.b,z=.5;if(x>=l-z&&x<=l+w+z&&y>=t-z&&y<=t+h+z&&w*h<m){m=w*h;k=i}});return k}
view.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=hit(e);view.style.cursor=k>=0?'pointer':'';hover(k)});view.addEventListener('pointerleave',()=>hover(-1));
view.addEventListener('click',e=>{choisir(hit(e))});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sel>=0)pick(-1)});
list.addEventListener('keydown',e=>{const b=P.map(p=>p.bt),i=b.indexOf(document.activeElement),k={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:b.length-1}[e.key];if(i<0||k===undefined)return;e.preventDefault();b[clamp(k,0,b.length-1)].focus()});
/* le fond du studio continue de chaque côté */
function sides(){const W0=base.naturalWidth,H0=base.naturalHeight;if(!W0)return;ext.forEach((e,i)=>{const c=document.createElement('canvas');c.width=1;c.height=14;c.getContext('2d').drawImage(base,i?W0-8:0,0,8,H0,0,0,1,14);e.style.background=`center/100% 100% url(${c.toDataURL()})`})}
base.complete?sides():base.addEventListener('load',sides);

/* ---------- départ */
if('scrollRestoration'in history&&!location.hash)history.scrollRestoration='auto';
let rz;addEventListener('resize',()=>{const k=rawU(),h0=vh,inFilm=k>0&&k<9.2;measure();lay();if(inFilm&&Math.abs(h0-vh)>1&&!tall)go(T0()+k*vh)});
measure();lay();u=rawU();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();pump()}},{rootMargin:'400% 0px'}).observe(top);requestAnimationFrame(t=>{prev=t;tick(t)});
})();
