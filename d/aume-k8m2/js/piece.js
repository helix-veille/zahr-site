/* La fiche d'une pièce : elle quitte le sac, arrive en grand en vraie 3D, et sa fiche se déplie à côté. */
import*as T from'three';import{GLTFLoader}from'./lib/GLTFLoader.js';
T.Cache.enabled=true; // le sac n'est téléchargé qu'une fois pour les deux scènes
const $=(s,r=document)=>r.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement,doigt=matchMedia('(pointer:coarse)').matches;
/* f image, g groupes 3D, v angle de vue, c couleur ; n : points montrés sur la pièce (x, profondeur, hauteur) */
const P=[
{f:'rabat',t:'Rabat',c:'#9c3a22',g:['flap','tab'],v:[-.5,.32],a:"C'est lui qu'on voit en premier.",d:"Il part du dos, passe par-dessus le sac et retombe sur la façade. Un geste du poignet, et tout s'ouvre. Au milieu, une petite patte de cuir porte la plaque dorée.",m:'Cuir de veau grainé, doublé',o:'Sur le dessus, dans la continuité du dos',l:['dos','plaque'],n:[[[0,-.66,.44],'La patte du fermoir'],[[-1.36,-.52,.8],'Des coins arrondis'],[[1.39,-.3,1.72],'Une couture sur tout le bord']]},
{f:'plaque',t:'Plaque',c:'#1f4a3c',g:['plate'],v:[-.45,.2],a:'Le cadre du bijou.',d:"Une plaque percée d'une fenêtre. Le rabat descend, le fermoir passe dedans, et l'éclat se retrouve pile au centre du sac.",m:'Métal doré, argenté sur le modèle brun',o:'Sur la patte du rabat',l:['rabat','fermoir'],n:[[[.0,-.69,.53],'La fenêtre du fermoir'],[[-.155,-.69,.585],'Deux petites vis']]},
{f:'fermoir',t:'Fermoir',c:'#5a1a33',g:['knob','lock'],v:[-.75,.3],a:'Un quart de tour. Clac.',d:"La barrette passe dans la fenêtre de la plaque, puis pivote. Le rabat ne bouge plus. Au bout de deux jours, on le fait sans regarder.",m:'Métal doré, argenté sur le modèle brun',o:'Au milieu de la façade, sous le rabat',l:['plaque','facade'],n:[[[0,-.75,.61],'La barrette qui tourne'],[[.13,-.55,.51],'La base, posée sur le cuir']]},
{f:'passepoil',t:'Passepoil',c:'#22305c',g:['piping'],fil:1,v:[-.5,.16],a:"Le trait d'eyeliner du sac.",d:"Un mince cordon de cuir, glissé tout autour de la façade. Il dessine la silhouette et souligne les coins. Sans lui, le sac perdrait son contour.",m:'Cuir fin, roulé en cordon',o:'Entre la façade et le soufflet',l:['facade','soufflet'],n:[[[-1.4,-.44,.08],'Il épouse les coins'],[[1.46,-.44,1.2],'Il remonte de chaque côté']]},
{f:'facade',t:'Façade',c:'#9c3a22',g:['front'],v:[-.45,.12],a:"Pas de logo. C'est voulu.",d:"Un grand panneau de cuir grainé, tenu par une couture qui en suit le bord. Le fermoir se pose au milieu, et rien d'autre ne vient crier.",m:'Cuir de veau grainé',o:'Devant, sous le rabat',l:['fermoir','passepoil','soufflet'],n:[[[.3,-.52,1.05],'Le grain du cuir'],[[1.36,-.48,.45],'La couture du bord']]},
{f:'doublure',t:'Doublure',c:'#1f4a3c',g:['lining'],v:[-.42,.78],a:'Le côté que vous êtes seule à voir.',d:"À l'intérieur, un ton plus clair, pour retrouver ses clés du premier coup d'œil. Une poche est cousue au dos et, juste au-dessus, Aumé s'écrit en doré.",m:'Doublure lisse, ton clair',o:"À l'intérieur du sac",l:['soufflet','dos'],n:[[[-.7,.38,1.15],'La poche intérieure'],[[.1,.41,1.4],'Aumé, en lettres dorées']]},
{f:'soufflet',t:'Soufflet',c:'#5a1a33',g:['gusset'],v:[-.6,.42],a:"C'est lui qui fait de la place.",d:"Une longue bande de cuir qui descend d'un côté, passe sous le sac et remonte de l'autre. Elle relie la façade au dos et donne au Milo toute son épaisseur.",m:'Cuir de veau grainé, doublé',o:'Sur les côtés et sous le sac',l:['facade','dos','pieds'],n:[[[1.43,0,1.2],"L'épaisseur du sac"],[[-.3,0,0],'Le fond']]},
{f:'dos',t:'Dos',c:'#22305c',g:['back'],v:[2.65,.14],a:'Même de dos, il est soigné.',d:"Un panneau d'un seul tenant, cousu sur tout le bord. C'est de lui que part le rabat, et c'est lui qui se pose contre vous quand vous le portez.",m:'Cuir de veau grainé, doublé',o:'Derrière, contre vous',l:['rabat','soufflet'],n:[[[-1.36,.48,.4],'La couture du bord'],[[.4,.52,1.0],'Un seul grand panneau']]},
{f:'bandouliere',t:'Bandoulière',c:'#9c3a22',g:['strap'],v:[-.4,.14],a:"À l'épaule, ou en travers.",d:"Un seul lien de cuir pour les deux. Il traverse les œillets, se règle à la boucle, et deux passants retiennent le bout qui dépasse.",m:'Cuir, cousu sur les deux bords',o:'Au-dessus du sac',l:['boucle','oeillets'],n:[[[1.0,-.12,2.76],'Deux passants'],[[-.55,-.1,3.27],'Une couture de chaque côté']]},
{f:'boucle',t:'Boucle',c:'#1f4a3c',g:['buckle'],v:[.75,.2],a:'Un cran de plus, un cran de moins.',d:"Un cadre aux coins ronds, un ardillon au milieu. On tire, on règle, et la bandoulière tombe à la bonne hauteur.",m:'Métal doré, argenté sur le modèle brun',o:'Sur la bandoulière',l:['bandouliere'],n:[[[1.14,-.04,2.5],"L'ardillon"],[[1.12,.1,2.4],'Des coins ronds']]},
{f:'oeillets',t:'Œillets',c:'#5a1a33',g:['eyelets'],v:[-.35,.75],s:.84,a:'Deux anneaux, et tout tient.',d:"Ils sont percés dans le haut du rabat, un de chaque côté. La bandoulière passe dedans, et c'est le métal qui frotte à la place du cuir.",m:'Métal doré, argenté sur le modèle brun',o:'En haut du rabat, de chaque côté',l:['bandouliere','rabat'],n:[[[-1.13,-.17,1.85],"L'anneau de métal"],[[1.13,-.04,1.83],'La bandoulière passe ici']]},
{f:'pieds',t:'Pieds',c:'#22305c',g:['feet'],v:[-.45,-.42],s:.62,a:'La table du café ? Même pas peur.',d:"Quatre petits pieds sous le fond. On pose le sac, et le cuir reste au-dessus. C'est le détail qu'on ne remarque qu'en le retournant.",m:'Métal doré, argenté sur le modèle brun',o:'Sous le sac, aux quatre coins',l:['soufflet'],n:[[[-.92,-.25,-.1],'Quatre pieds arrondis']]}];
const N=P.length,OFF={plate:[0,-3.1,-.4],tab:[0,-2.35,-.3],flap:[0,-2.35,-.3],knob:[0,-1.75,-.4],lock:[0,-1.45,-.35],piping:[0,-1.2,-.5],front:[0,-.8,0],lining:[0,.7,.1],gusset:[0,1.8,.25],back:[0,2.8,.4],feet:[0,1.4,-.4],eyelets:[0,-1.2,.45],strap:[0,.2,.6],buckle:[.4,-.4,.3]};

/* ---------- la page ---------- */
const dl=document.createElement('dialog');dl.id='fp';dl.innerHTML=`<div class="fpi"><div class="fps"><div class="fpb"></div><div class="fpb"></div><h2 class="fpt"></h2><canvas class="fpc" tabindex="0" role="img"></canvas><img class="fpim" alt="" hidden><svg class="fpl" aria-hidden="true"></svg><div class="fpn"></div><p class="aide on g-tour fpa" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/></svg></i><span>Faites tourner la pièce ${doigt?'avec le doigt':'avec la souris'}</span></p></div>
<article class="fpf"><svg class="fpk" aria-hidden="true"><rect x="11" y="11" rx="15"/></svg><div class="fpx"><p class="fph"></p><p class="fpd"></p><dl><div><dt>Matière</dt><dd class="fpm"></dd></div><div><dt>Sa place</dt><dd class="fpo"></dd></div><div><dt>Elle se monte avec</dt><dd class="fpv"></dd></div></dl><button type="button" class="fpp"></button><button type="button" class="fpe"></button><nav class="fpg" aria-label="Les douze pièces"></nav></div></article></div>
<button type="button" class="fpq">Fermer</button>`;
document.body.append(dl);
const sc=$('.fpi',dl),st=$('.fps',dl),cv=$('.fpc',dl),im=$('.fpim',dl),nom=$('.fpt',dl),fic=$('.fpf',dl),svg=$('.fpl',dl),notes=$('.fpn',dl),bp=$('.fpp',dl),pill=$('.fpa',dl),fonds=[...dl.querySelectorAll('.fpb')],nav=$('.fpg',dl);
P.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<img src="assets/parts/m-${p.f}.webp" alt="" loading="lazy"><span>${p.t}</span>`;b.addEventListener('click',()=>passer(i));nav.append(b)});

/* ---------- la 3D ---------- */
let R,S,C,bag,pivot,G={},J,M,morphs=[],fant,pret=null,mort=false;
const box=new Map();
function charger(){return pret??=(async()=>{
 R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<760?1.75:2));R.setClearColor(0,0);R.toneMapping=T.AgXToneMapping;R.toneMappingExposure=1.05;
 S=new T.Scene;C=new T.PerspectiveCamera(22,1,.1,100);C.position.z=12;
 {const E=new T.Scene,B=(x,y,z,w,h,k,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};E.background=new T.Color(.12,.11,.1);B(-6,6,6,6,5,7,0xfff4e6);B(8,3,-2,2.4,8,8,0xffe9d0);B(0,9,-1,8,4,4);B(7,0,8,5,5,1.4,0xe6efff);B(-9,1,-3,1.4,7,5,0xffe2bd);B(0,-8,4,7,3,1.6,0xffe2bd);const q=new T.PMREMGenerator(R);S.environment=q.fromScene(E,.02).texture;q.dispose()}
 const key=new T.DirectionalLight(0xfff1df,2.6),dos=new T.DirectionalLight(0xffc08a,2);key.position.set(-4,6,7);dos.position.set(4,4,-6);S.add(key,dos);
 const gr=new T.TextureLoader().load('assets/3d/grain.jpg');gr.wrapS=gr.wrapT=T.RepeatWrapping;gr.repeat.set(3.6,3.6);gr.anisotropy=8;
 const[g,j]=await Promise.all([new GLTFLoader().loadAsync('assets/3d/milo.glb'),fetch('assets/3d/milo.json').then(r=>r.json())]);J=j;
 const mk=(r,v,b,o)=>new T.MeshPhysicalMaterial({color:new T.Color().setRGB(r,v,b),side:2,...o}),ns=k=>({normalMap:gr,normalScale:new T.Vector2(k,k)});
 M={cuir:mk(.305,.28,.243,{roughness:.5,...ns(.6)}),cuir_fin:mk(.295,.27,.234,{roughness:.48,...ns(.3)}),doublure:mk(.30,.225,.15,{roughness:.52,...ns(.1)}),laiton:mk(.86,.56,.20,{metalness:1,roughness:.2}),fil:mk(.50,.47,.41,{roughness:.7}),noir:mk(.01,.01,.01,{roughness:.9}),dorure:mk(.75,.5,.2,{metalness:1,roughness:.35})};
 /* le reste du sac, en transparence : seuls ses contours prennent la lumière */
 fant=new T.ShaderMaterial({uniforms:{o:{value:0}},transparent:true,depthWrite:false,side:2,vertexShader:'varying vec3 n,e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float o;varying vec3 n,e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(1.,.93,.84,o*(.03+.40*f*f*f));}'});
 pivot=new T.Group;bag=new T.Group;bag.rotation.x=-Math.PI/2;pivot.add(bag);S.add(pivot);
 const L=[];g.scene.traverse(o=>{if(o.isMesh)L.push(o)});
 for(const o of L){let n=o.name,q=o.parent;while(q&&!n.includes('__')){n=q.name;q=q.parent}const k=n.split('__')[0],mm=[].concat(o.material).map(m=>M[m.name.replace(/\.\d+$/,'')]||M.cuir);o.userData.m=mm.length>1?mm:mm[0];o.userData.nu=mm[0]===M.fil;o.frustumCulled=false;if(o.morphTargetInfluences)morphs.push(o);const b=o.userData.b=new T.Box3().setFromBufferAttribute(o.geometry.attributes.position);o.userData.x=Math.sign(b.min.x+b.max.x);if(!G[k]){G[k]=new T.Group;G[k].matrixAutoUpdate=false;bag.add(G[k])}G[k].add(o)}
 P.forEach((p,i)=>{const b=new T.Box3;for(const k of p.g)for(const o of G[k].children){const q=o.userData.b.clone();if(p.s)q.translate(new T.Vector3(-o.userData.x*p.s,0,0));b.union(q)}const c=b.getCenter(new T.Vector3),s=b.getSize(new T.Vector3);box.set(i,{c,r:s.length()/2,s})});
 mesurer();for(const i in P){habiller(+i);for(const q in G)G[q].visible=true;R.compile(S,C)}if(cur>=0){habiller(cur);t0=performance.now()}
})().catch(e=>{mort=true;console.warn('fiche pièce : 3D indisponible',e?.message);dl.classList.add('plat')})}
const TOUT={c:new T.Vector3(0,0,1.62),r:2.25};
function habiller(i){const p=P[i];for(const k in G){const moi=p.g.includes(k);for(const o of G[k].children){o.material=moi?o.userData.m:Array.isArray(o.userData.m)?[fant,fant]:fant;o.visible=moi||!o.userData.nu;o.userData.moi=moi;o.renderOrder=moi?0:1}G[k].userData.moi=moi}}
const m4=new T.Matrix4,rx=new T.Matrix4;
function suivre(o,k){const f=J.follow,x=clamp(o,0,1)*(f.length-1),i=Math.min(f.length-2,Math.floor(x)),t=x-i,a=f[i],b=f[i+1],v=[0,1,2].map(j=>lerp(a[k+j],b[k+j],t));return m4.makeTranslation(0,v[1],v[2]).multiply(rx.makeRotationX(v[0])).clone()}

/* ---------- état ---------- */
let cur=-1,W=1,H=1,tall=false,ouvert=false,raf=0,prev=0,t0=0,a=0,sort=0,place=0,placeT=0,yaw=0,pit=0,vy=0,drag=null,dep=null,tourne=false,els=[],lib=0,bas=0,cible={x:0,y:0,r:1};
function mesurer(){const r=st.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight;tall=innerWidth<=760||innerWidth/innerHeight<.95;if(R){R.setSize(W,H,false);C.aspect=W/H}
 const f=tall?0:fic.offsetWidth+innerWidth*.03;cible=tall?{x:W/2,y:H*.55,r:Math.min(W*.38,H*.27)}:{x:(W-f)/2,y:H*.56,r:Math.min((W-f)*.36,H*.35)};
 st.style.setProperty('--sx',cible.x+'px');st.style.setProperty('--sy',cible.y+'px');st.style.setProperty('--sr',cible.r+'px');
 if(cur>=0){nom.style.fontSize='100px';const w=nom.scrollWidth,z=Math.min((tall?W*.9:W-f-innerWidth*.05)/w*100,tall?W*.26:H*.36);nom.style.fontSize=z+'px';bas=nom.offsetTop+z*1.02+(tall?16:20)}
 const k=$('.fpk',dl);$('rect',k).setAttribute('width',Math.max(0,fic.clientWidth-22));$('rect',k).setAttribute('height',Math.max(0,fic.scrollHeight-22))}
const txt=(q,t)=>$(q,dl).textContent=t;
function remplir(i){cur=i;const p=P[i];dl.setAttribute('aria-label','La pièce : '+p.t);nom.textContent=p.t;txt('.fph',p.a);txt('.fpd',p.d);txt('.fpm',p.m);txt('.fpo',p.o);cv.setAttribute('aria-label',p.t+' du sac Milo, en 3D');im.src=`assets/parts/${p.f}.webp`;im.hidden=!mort&&!!box.size;txt('.fpe','Pièce suivante : '+P[(i+1)%N].t.toLowerCase());
 const v=$('.fpv',dl);v.textContent='';for(const l of p.l){const j=P.findIndex(x=>x.f===l),b=document.createElement('button');b.type='button';b.textContent=P[j].t;b.addEventListener('click',()=>passer(j));v.append(b)}
 [...nav.children].forEach((b,j)=>j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 notes.textContent='';svg.textContent='';els=p.n.map(([q,t])=>{const e=document.createElement('span');e.textContent=t;notes.append(e);const l=document.createElementNS(svg.namespaceURI,'path'),o=document.createElementNS(svg.namespaceURI,'circle');o.setAttribute('r',5);svg.append(l,o);return{e,l,o,q,x:null}});
 place=placeT=0;pill.classList.toggle('vue',tourne);libelle();a=0;sort=0;yaw=p.v[0]-(calm?0:2.6);pit=p.v[1];vy=0;if(R&&!mort&&G.flap)habiller(i);fic.scrollTop=0;mesurer()}
const libelle=()=>{bp.textContent=placeT?'La ressortir du sac':'La voir à sa place dans le sac';bp.setAttribute('aria-pressed',!!placeT)};
function fond(c,x,y){const[u,v]=fonds;st.insertBefore(u,v.nextSibling);fonds.reverse();u.style.background=c;if(calm)return;const z=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));u.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${z}px at ${x}px ${y}px)`}],{duration:820,easing:'cubic-bezier(.6,0,.15,1)'})}
/* la fiche se déplie depuis la pièce, comme un rabat qu'on ouvre */
function deplier(d){if(calm)return;fic.animate(tall?[{transform:'translateY(70%)',opacity:0},{transform:'none',opacity:1}]:[{transform:'perspective(1700px) translateX(-46%) rotateY(-96deg)',opacity:0},{opacity:1,offset:.25},{transform:'perspective(1700px) rotateY(7deg)',offset:.78},{transform:'perspective(1700px) rotateY(0deg)',opacity:1}],{duration:tall?700:1050,delay:d,easing:'cubic-bezier(.3,.7,.2,1)',fill:'backwards'});
 [...$('.fpx',dl).children].forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:520,delay:d+420+i*75,easing:'cubic-bezier(.2,.75,.15,1)',fill:'backwards'}));
 nom.animate([{opacity:0,transform:'translate(-50%,24%)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:900,delay:Math.max(0,d-160),easing:'cubic-bezier(.2,.75,.15,1)',fill:'backwards'})}
function ouvrir(i,r){if(!dl.open){dl.showModal();root.classList.add('fiche')}ouvert=true;charger();sc.scrollTop=0;remplir(i);const x=r?r.left+r.width/2:innerWidth/2,y=r?r.top+r.height/2:innerHeight/2;dep=r&&{x,y,r:Math.hypot(r.width,r.height)/2};fond(P[i].c,x,y);deplier(380);$('.fpq',dl).focus({preventScroll:true});pill.classList.toggle('vue',tourne);cancelAnimationFrame(raf);prev=performance.now();t0=prev;raf=requestAnimationFrame(image)}
function passer(i){if(i===cur||lib)return;const f=()=>{lib=0;dep=null;remplir(i);fond(P[i].c,cible.x,cible.y);deplier(200);if(tall)sc.scrollTo({top:0,behavior:calm?'instant':'smooth'})};if(calm||mort)return f();sort=.0001;lib=1;notes.classList.add('off');svg.classList.add('off');fic.animate([{opacity:1,transform:'none'},{opacity:0,transform:tall?'translateY(30%)':'perspective(1700px) rotateY(-50deg)'}],{duration:260,easing:'ease-in'});setTimeout(f,250)}
function fermer(){if(!dl.open)return;const f=()=>dl.close();if(calm)return f();dl.animate([{opacity:1},{opacity:0}],{duration:260}).onfinish=f}
dl.addEventListener('close',()=>{ouvert=false;cancelAnimationFrame(raf);root.classList.remove('fiche');dispatchEvent(new CustomEvent('piece:fermee',{detail:cur}))});
dl.addEventListener('cancel',e=>{e.preventDefault();fermer()});$('.fpq',dl).addEventListener('click',fermer);
$('.fpe',dl).addEventListener('click',()=>passer((cur+1)%N));
bp.addEventListener('click',()=>{placeT=placeT?0:1;pill.classList.toggle('vue',tourne||!!placeT);if(calm)place=placeT;libelle();if(tall)sc.scrollTo({top:0,behavior:calm?'instant':'smooth'})});
dl.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();if(e.target===cv){yaw+=d*.25;fini()}else passer((cur+d+N)%N)});
const fini=()=>{if(!tourne){tourne=true;pill.classList.add('vue')}};
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};vy=x*.009;yaw+=vy;pit=clamp(pit+y*.005,-1.1,1.25);if(Math.abs(x)>2)fini()});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
addEventListener('resize',()=>{if(ouvert)mesurer()});

/* ---------- boucle ---------- */
const v3=new T.Vector3,c3=new T.Vector3;
function image(n){if(!ouvert)return;raf=requestAnimationFrame(image);const dt=Math.min(.05,(n-prev)/1000);prev=n;if(mort||!box.size)return;im.hidden=true;
 const p=P[cur],b=box.get(cur),t=(n-t0)/1000;a=calm?1:Math.min(1,a+dt/1.15);if(sort)sort=Math.min(1,sort+dt/.25);place=calm?placeT:damp(place,placeT,3.6,dt);const k=ss(0,1,place),e=1-Math.pow(1-a,3);
 if(!drag){yaw+=vy;vy*=Math.exp(-4*dt)}if(a<1&&!calm)yaw+=2.6*(e-(1-Math.pow(1-Math.max(0,a-dt/1.15),3)));
 /* ce que fait la pièce : le fermoir pivote, le rabat s'ouvre une fois en place */
 const cyc=calm?0:t%5,geste=p.f==='fermoir'?ss(.9,1.5,cyc)-ss(3.4,4,cyc):0,op=p.f==='rabat'?k*.5*(ss(.6,2,cyc)-ss(3,4.6,cyc)):0,o=ss(.18,1,op);
 for(const m of morphs){const K=J.ko;for(let i=1;i<K.length;i++){const x=K[i-1],y=K[i],z=i<K.length-1?K[i+1]:9;m.morphTargetInfluences[i-1]=o>=x&&o<=y?(o-x)/(y-x):o>y&&o<z?(z-o)/(z-y):0}}
 fant.uniforms.o.value=k;for(const m of[M.cuir,M.cuir_fin,M.doublure,M.laiton]){m.emissive.setRGB(1,.62,.28);m.emissiveIntensity=k*(p.fil?.9:.07)}
 for(const q in G){const moi=G[q].userData.moi,f=OFF[q]||[0,0,0],u=moi?0:1-k;let A=q==='tab'||q==='plate'?suivre(o,0):q==='eyelets'||q==='strap'||q==='buckle'?suivre(o,3):new T.Matrix4;if(q==='knob'){const z=J.zl;A=new T.Matrix4().makeTranslation(0,0,z).multiply(new T.Matrix4().makeRotationY(Math.PI/2*(1-geste))).multiply(new T.Matrix4().makeTranslation(0,0,-z))}
  G[q].visible=moi||k>.01;G[q].matrix.makeTranslation(f[0]*u,f[1]*u,f[2]*u).multiply(A);for(const m of G[q].children)m.position.x=moi&&p.s?-m.userData.x*p.s*(1-k):0}
 /* cadrage : la pièce part de sa place sur l'image et vient se poser au centre */
 const pu=H/(2*12*Math.tan(11*Math.PI/180)),d=dep||{x:cible.x,y:cible.y,r:cible.r*.25},cx=lerp(d.x,cible.x,e),cy=lerp(d.y,cible.y,e)-(calm?0:Math.sin(e*Math.PI)*H*.05),rp=lerp(d.r,cible.r*(b.s.x>2?1.12:1),e)*(1-sort*sort)*lerp(1,1.02,k),r=lerp(b.r,TOUT.r,k);
 c3.copy(b.c).lerp(TOUT.c,k);const s=rp/pu/r;bag.scale.setScalar(s);bag.position.set(-c3.x*s,-c3.z*s,c3.y*s);
 pivot.rotation.set(pit*(1-k*.45),yaw+(calm?0:Math.sin(t*.6)*.07)-k*(p.f==='dos'?0:0),0,'XYZ');pivot.position.y=calm?0:Math.sin(t*1.1)*.025;
 C.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);C.updateProjectionMatrix();R.render(S,C);
 /* les traits qui montrent les détails */
 const vu=ss(.86,1,a)*(1-ss(0,.35,k));notes.classList.toggle('off',vu<.5||!!sort);svg.classList.toggle('off',vu<.5||!!sort);
 if(a<.86)return;pivot.updateMatrixWorld(true);const ys=[];
 for(const x of els){v3.set(...x.q);if(p.s)v3.x-=Math.sign(v3.x)*p.s;bag.localToWorld(v3);const z=v3.z;v3.project(C);const px=(v3.x+1)/2*W,py=(1-v3.y)/2*H,dr=px>=cible.x?1:-1;if(x.sens===undefined||Math.abs(px-cible.x)>cible.r*.22)x.sens=dr;
  const w=x.w??=x.e.offsetWidth,lim=tall?W:W-fic.offsetWidth-innerWidth*.03;let lx=tall?(x.sens>0?W-w-16:w+16):clamp(cible.x+x.sens*(cible.r*(tall?.62:.98)),x.sens>0?0:w+16,x.sens>0?lim-w-(tall?14:26):lim),ly=tall?(x.haut??=py<cible.y)?bas:H-(tourne?58:104):clamp(py+(py<cible.y?-1:1)*cible.r*.22,bas,H*.9);
  for(const q of ys)if((q.s===x.sens||tall&&q.w+w>W-96)&&Math.abs(q.y-ly)<30)ly=tall?q.y+(x.haut?30:-30):q.y+(ly>=q.y?34:-34);ys.push({s:x.sens,y:ly,w});
  if(x.x===null){x.x=lx;x.y=ly}else{x.x=damp(x.x,lx,8,dt);x.y=damp(x.y,ly,8,dt)}
  const op=!p.fil&&z<-.55?0:1;x.e.style.opacity=op;x.l.style.opacity=x.o.style.opacity=op;x.e.style.transform=`translate(${x.x-(x.sens<0?w:0)}px,${x.y}px) translateY(-50%)`;const jx=x.x-x.sens*7;x.l.setAttribute('d',`M${px} ${py}L${jx-x.sens*16} ${x.y}L${jx} ${x.y}`);x.o.setAttribute('cx',px);x.o.setAttribute('cy',py)}
}
/* le sac se charge quand la scène approche ; la liste de la page ouvre la fiche */
const sec=$('#pieces');new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();(window.requestIdleCallback||setTimeout)(charger)}},{rootMargin:'60% 0px'}).observe(sec);
addEventListener('piece:sortir',e=>{e.preventDefault();ouvrir(e.detail.i,e.detail.r)});sec.classList.add('fiches');
