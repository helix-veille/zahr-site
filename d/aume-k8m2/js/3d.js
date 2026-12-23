import*as T from'three';import{GLTFLoader}from'./lib/GLTFLoader.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement;
function gl(cv){try{const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<760?1.75:2));r.setClearColor(0,0);return r}catch(e){return null}}
const near=(el,fn,m='120%')=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:m});o.observe(el)};
const seen=el=>{const s={v:false};new IntersectionObserver(e=>s.v=e[e.length-1].isIntersecting).observe(el);return s};
function loop(vis,f){let p=0;const t=n=>{const dt=Math.min(.05,(n-p)/1000);p=n;if(vis.v&&!document.hidden)f(dt,n/1000);requestAnimationFrame(t)};requestAnimationFrame(t)}

/* ================= le Milo en main ================= */
const sm=$('#milo');near(sm,async()=>{
  const cv=$('#mcv'),R=gl(cv),stage=cv.parentElement;if(!R){sm.classList.add('nogl');return}
  R.toneMapping=T.AgXToneMapping;R.toneMappingExposure=.92;
  const S=new T.Scene,C=new T.PerspectiveCamera(22,1,.1,100);
  // studio : boites a lumiere
  {const E=new T.Scene,B=(x,y,z,w,h,k,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
   E.background=new T.Color(.10,.093,.082);B(-6,6,6,6,5,7,0xfff4e6);B(8,3,-2,2.4,8,8,0xffe9d0);B(0,9,-1,8,4,4);B(7,0,8,5,5,1.1,0xe6efff);B(-9,1,-3,1.4,7,5,0xffe2bd);
   const P=new T.PMREMGenerator(R);S.environment=P.fromScene(E,.02).texture;P.dispose()}
  const key=new T.DirectionalLight(0xfff1df,2.6);key.position.set(-4,6,7);S.add(key);
  const grain=new T.TextureLoader().load('assets/3d/grain.jpg');grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3.6,3.6);grain.anisotropy=8;
  const [g,J]=await Promise.all([new GLTFLoader().loadAsync('assets/3d/milo.glb'),fetch('assets/3d/milo.json').then(r=>r.json())]);
  const mk=(o)=>new T.MeshPhysicalMaterial(o),L=(r,g,b)=>new T.Color().setRGB(r,g,b),ns=k=>new T.Vector2(k,k);
  const M={cuir:mk({color:L(.305,.28,.243),roughness:.5,normalMap:grain,normalScale:ns(.5),side:2}),cuir_fin:mk({color:L(.295,.27,.234),roughness:.48,normalMap:grain,normalScale:ns(.3),side:2}),doublure:mk({color:L(.30,.225,.15),roughness:.52,normalMap:grain,normalScale:ns(.10),side:2}),laiton:mk({color:L(.86,.56,.20),metalness:1,roughness:.2,side:2}),fil:mk({color:L(.50,.47,.41),roughness:.7}),noir:mk({color:L(.01,.01,.01),roughness:.9}),dorure:mk({color:L(.75,.5,.2),metalness:1,roughness:.35})};
  const TEINTES={gris:[[.305,.28,.243],[.86,.56,.20],[.50,.47,.41]],brun:[[.050,.030,.024],[.80,.80,.80],[.085,.055,.044]]};
  R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=7;key.shadow.bias=-.0006;Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-4,near:1,far:22});
  const contre=new T.DirectionalLight(0xffc08a,2.2);contre.position.set(4,4,-6);S.add(contre);
  const FU={r:{value:new T.Vector2(1,1)},c:{value:new T.Vector2(.6,.47)},m:{value:new T.Vector2},a:{value:.4},t:{value:0},e:{value:0},x:{value:0},q:{value:0},y:{value:0},g:{value:grain},z:{value:new T.Vector2(.3,0)}};
  const FS=new T.Scene,FC=new T.Camera;{const f=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:FU,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 v;uniform vec2 r,c,m,z;uniform float a,t,e,x,q,y;uniform sampler2D g;
   // une arche : demi-cercle posé sur deux montants
   float arc(vec2 p,float w){return p.y>0.?length(p)-w:abs(p.x)-w;}
   vec3 ton(float i,float k){vec3 A=mix(vec3(.945,.64,.40),vec3(.36,.115,.055),pow(i/6.,.62)),B=mix(vec3(.62,.70,.55),vec3(.045,.145,.12),pow(i/6.,.62));return mix(A,B,k);}
   void main(){float as=r.x/r.y;vec2 p=(v-c)*vec2(as,1.);vec3 o=vec3(0.);float px=1./r.y;
    vec2 G=v*vec2(as,1.)*3.2;
    // du fond vers nous : 0 est la lumière derrière le sac, 6 la peau la plus proche
    for(int n=0;n<7;n++){float i=float(n);float k=smoothstep(0.,1.,q*2.2-i*.2);vec3 b=ton(i,k);
     vec3 N=texture2D(g,G*(.8+i*.07)+i*.37).xyz*2.-1.;
     vec2 P=p-m*(i*.011);
     if(n==0){float d=length(P*vec2(1.,.85));o=b*(1.10-.62*smoothstep(0.,a*1.5,d))+vec3(.10,.07,.04)*exp(-d*d*9.);continue;}
     float ou=smoothstep(0.,1.,e*1.9-(6.-i)*.14);
     float w=(a+(i-1.)*a*.30*(1.+x*.35))*(1.+x*.55)*ou+.011*sin(t*.75-i*.85)+y*.030*sin(t*5.-i*1.1);
     float d=arc(P,w);
     // l'ombre que cette peau pose sur la suivante
     float om=arc(P+vec2(.020,-.030),w);o*=1.-.60*smoothstep(-.085,.012,om);
     float f=smoothstep(-px,px,d);
     float li=.92+.20*N.x*-.7+.20*N.y+.10*v.y;
     float ch=exp(-abs(d-.004)*260.);
     vec3 u=b*li+b*ch*.55;
     // la couture du sellier, qui court le long du bord
     float s=P.y>0.?atan(P.y,P.x)*w:(P.x>0.?P.y:3.14159*w-P.y);float dir=mod(i,2.)*2.-1.;float L=.030;float zz=(fract((s+t*.016*dir)/L)-.5)*L;float dc=length(vec2(max(abs(zz)-.0085,0.),d-.021))-.0019;float ds=length(vec2(max(abs(zz)-.0085,0.),d-.0235))-.0024;
     float vu=1.-.94*smoothstep(z.x+.09,z.x-.01,v.x)*smoothstep(z.y-.03,z.y+.02,v.y);u*=1.-.45*vu*smoothstep(.003,-.001,ds);u=mix(u,mix(vec3(.98,.86,.70),vec3(.93,.83,.58),k)*(.92+.12*sin(zz*900.)),smoothstep(px,-px,dc)*.9*vu);
     o=mix(o,u,f);}
    // une nappe de lumière traverse la pièce
    float b=(p.x*.8+p.y*.55)-(mod(t*.11,2.6)-1.3);o*=1.+.16*exp(-b*b*26.);
    o*=mix(1.,.58,smoothstep(.42,.0,v.x)*step(1.,as));
    o=mix(o,vec3(.365,.341,.29),smoothstep(.90,1.,v.y)*.96);o*=mix(.62,1.,smoothstep(0.,.22,v.y));
    o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor=vec4(o,1.);}`}));f.frustumCulled=false;FS.add(f)}
  // le socle gainé de cuir
  const gs=grain.clone();gs.repeat.set(1,1);const Ms=mk({color:L(.33,.075,.022),roughness:.56,normalMap:gs,normalScale:ns(.5),envMapIntensity:.55}),socle=new T.Group;{for(const[pts,cote]of[[[[0,0],[2.02,0],[2.09,-.02],[2.13,-.07]],0],[[[2.13,-.07],[2.14,-.14],[2.14,-12]],1]]){const geo=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),128),q=geo.attributes.position,w=geo.attributes.uv;for(let i=0;i<q.count;i++)cote?w.setXY(i,w.getX(i)*14,q.getY(i)*1.04):w.setXY(i,q.getX(i)*1.04,q.getZ(i)*1.04);const a=new T.Mesh(geo,Ms);a.receiveShadow=true;socle.add(a)}const n=150,f=new T.InstancedMesh(new T.CapsuleGeometry(.0125,.045,3,8),M.fil2=mk({color:L(.80,.62,.42),roughness:.7}),n*2),o=new T.Object3D;for(let i=0;i<n*2;i++){const w=i/n*Math.PI*2,h=i<n;if(h){o.position.set(Math.cos(w)*1.93,.006,Math.sin(w)*1.93);o.rotation.set(Math.PI/2,0,w,'YXZ');o.rotation.set(Math.PI/2,-w,0,'YXZ')}else{o.position.set(Math.cos(w)*2.145,-.24,Math.sin(w)*2.145);o.rotation.set(Math.PI/2,-w,0,'YXZ')}o.updateMatrix();f.setMatrixAt(i,o.matrix)}socle.add(f)}
  const SA=L(.33,.075,.022),SB=L(.018,.085,.062);let nrj=0,fx=0,fy=0,gx=0,gy=0,tq=0;S.add(socle);stage.addEventListener('pointermove',e=>{gx=e.clientX/innerWidth*2-1;gy=1-e.clientY/innerHeight*2});
  const world=new T.Group,bag=new T.Group;world.add(bag);S.add(world);bag.rotation.x=-Math.PI/2;
  const G={};const grp=n=>G[n]??=bag.add(new T.Group).children.at(-1);
  const list=[];g.scene.traverse(o=>{if(o.isMesh)list.push(o)});const morphs=[];
  for(const o of list){let n=o.name,q=o.parent;while(q&&!n.includes('__')){n=q.name;q=q.parent}const k=n.split('__')[0];const mm=[].concat(o.material).map(m=>M[m.name.replace(/\.\d+$/,'')]||M.cuir);o.material=mm.length>1?mm:mm[0];o.frustumCulled=false;o.castShadow=true;if(o.morphTargetInfluences)morphs.push(o);grp(k).add(o)}
  const OFF={plate:[0,-3.1,-.40],tab:[0,-2.35,-.30],flap:[0,-2.35,-.30],knob:[0,-1.75,-.40],lock:[0,-1.45,-.35],piping:[0,-1.2,-.5],front:[0,-.5,0],lining:[0,.7,.10],gusset:[0,1.8,.25],back:[0,2.8,.40],feet:[0,1.4,-.40],eyelets:[0,-1.2,.45],strap:[0,.2,.30],buckle:[.4,-.4,.30]};
  const st={ex:0,op:0,ext:0,opt:0,yaw:-.45,pit:.16,vy:0,vp:0,drag:false,idle:0,tint:0};
  const m4=new T.Matrix4,rx=new T.Matrix4;
  function follow(o,k){const f=J.follow,x=clamp(o,0,1)*(f.length-1),i=Math.min(f.length-2,Math.floor(x)),t=x-i,a=f[i],b=f[i+1],v=[0,1,2].map(j=>lerp(a[k+j],b[k+j],t));return m4.makeTranslation(0,v[1],v[2]).multiply(rx.makeRotationX(v[0]))}
  for(const k in G)G[k].matrixAutoUpdate=false;
  function pose(){const p=st.op,o=ss(.18,1,p),e=ss(0,1,st.ex);
    for(const m of morphs){const K=J.ko;for(let i=1;i<K.length;i++){const a=K[i-1],b=K[i],c=i<K.length-1?K[i+1]:9;m.morphTargetInfluences[i-1]=o>=a&&o<=b?(o-a)/(b-a):o>b&&o<c?(c-o)/(c-b):0}}
    for(const k in G){const f=OFF[k]||[0,0,0];let A;
      if(k==='tab'||k==='plate')A=follow(o,0).clone();else if(k==='eyelets'||k==='strap'||k==='buckle')A=follow(o,3).clone();
      else if(k==='knob'){const z=J.zl,r=Math.PI/2*(1-ss(0,.2,p));A=new T.Matrix4().makeTranslation(0,0,z).multiply(new T.Matrix4().makeRotationY(r)).multiply(new T.Matrix4().makeTranslation(0,0,-z))}
      else A=new T.Matrix4;
      G[k].matrix.makeTranslation(f[0]*e,f[1]*e,f[2]*e).multiply(A)}}
  let W=0,H=0;const fit=()=>{const r=cv.parentElement.getBoundingClientRect();W=r.width;H=r.height;R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix()};const mc=$('.mcopy',sm),ml=$('.mctl',sm);let zf=1,zc=.5;const zone=()=>{fit();const a=mc.offsetTop+mc.offsetHeight,b=ml.offsetTop;zf=(b-a)/H;zc=(a+b)/2/H};zone();addEventListener('resize',zone);document.fonts?.ready.then(zone);
  stage.addEventListener('pointerdown',e=>{if(e.target!==cv)return;st.drag=true;st.x=e.clientX;st.y=e.clientY;cv.setPointerCapture(e.pointerId);cv.classList.add('grab')});
  stage.addEventListener('pointermove',e=>{if(!st.drag)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;st.x=e.clientX;st.y=e.clientY;st.vy=dx*.0075;st.vp=dy*.005;st.yaw+=st.vy;st.pit=clamp(st.pit+st.vp,-.35,1.1);st.idle=0});
  const up=()=>{st.drag=false;cv.classList.remove('grab')};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
  const sl=$('#mex'),bo=$('#mop');sl.addEventListener('input',()=>{st.ext=sl.value/100;sl.style.setProperty('--v',sl.value+'%');if(st.ext>.02&&st.opt){st.opt=0;lab()}});
  const lab=()=>{bo.textContent=st.opt?'Refermer le rabat':'Ouvrir le rabat';bo.setAttribute('aria-pressed',!!st.opt)};
  bo.addEventListener('click',()=>{st.opt=st.opt?0:1;if(st.opt){st.ext=0;sl.value=0;sl.style.setProperty('--v','0%')}lab()});
  $$('[data-tint]').forEach(b=>b.addEventListener('click',()=>{$$('[data-tint]').forEach(x=>x.setAttribute('aria-pressed',x===b));st.tint=b.dataset.tint==='brun'?1:0}));
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){e.preventDefault();st.yaw+=k[0];st.pit=clamp(st.pit+k[1],-.35,1.1);st.idle=0}});
  let tn=0;const cA=new T.Color,cB=new T.Color,mix=(m,i)=>m.color.copy(cA.setRGB(...TEINTES.gris[i])).lerp(cB.setRGB(...TEINTES.brun[i]),tn);
  let enter=calm?1:0;const vis=seen(sm);sm.classList.add('ready');
  loop(vis,(dt,t)=>{
    st.ex=calm?st.ext:damp(st.ex,st.ext,6,dt);st.op=calm?st.opt:st.op+clamp(st.opt-st.op,-dt/1.5,dt/1.5);tn=damp(tn,st.tint,5,dt);mix(M.cuir,0);mix(M.cuir_fin,0);mix(M.laiton,1);mix(M.fil,2);
    const r=sm.getBoundingClientRect(),pr=clamp(1-r.top/innerHeight,0,1);enter=calm?1:damp(enter,ss(.25,1,pr),5,dt);
    st.idle+=dt;if(!st.drag){st.yaw+=st.vy;st.vy*=Math.exp(-4*dt);if(!calm&&st.idle>2.5&&st.ex<.05)st.yaw=damp(st.yaw,-.45+Math.sin(t*.35)*.5+Math.round((st.yaw+.45)/6.2832)*6.2832,.9,dt)}
    pose();const o=ss(.2,1,st.op),e=st.ex,tall=W/H<1;
    world.rotation.y=st.yaw-(1-enter)*2.4-e*.5;world.position.y=-(1-enter)*1.2+(calm?0:Math.sin(t*.9)*.03);
    C.position.setFromSphericalCoords((tall?Math.max(15.5,8.2/(W/H)*1.34,4.1/(.389*zf)):14.6)*(1+e*.62+o*.12),Math.PI/2-st.pit-e*.12-o*.32,0);C.lookAt(0,lerp(1.55,1.35,e)+o*.22,0);
    C.setViewOffset(W,H,tall?0:-W*.11,tall?H*(.5-zc):H*.06,W,H);
    // le décor répond à la main : il s'ouvre au démontage, ondule quand on tourne, change de peau avec la couleur
    const di=tall?Math.max(15.5,8.2/(W/H)*1.34,4.1/(.389*zf)):14.6,hb=3.7/(2*di*Math.tan(11*Math.PI/180));nrj=damp(nrj,calm?0:clamp(Math.abs(st.vy)*14+Math.abs(st.opt-st.op)*.7,0,1),3,dt);fx=damp(fx,calm?0:gx+Math.sin(st.yaw)*.6,3,dt);fy=damp(fy,calm?0:gy,3,dt);tq=calm?st.tint:tq+clamp(st.tint-tq,-dt/1.1,dt/1.1);
    FU.r.value.set(R.domElement.width,R.domElement.height);FU.c.value.set(tall?.5:.61,(tall?1-zc:.56)-hb*.04);FU.m.value.set(fx,fy);FU.a.value=hb*(tall?.60:.60);FU.z.value.set(tall?.74:.28,tall?1-(mc.offsetTop+mc.offsetHeight)/H-.02:0);FU.t.value=calm?0:t;FU.e.value=enter;FU.x.value=e;FU.q.value=tq;FU.y.value=nrj;
    Ms.color.copy(SA).lerp(SB,ss(0,1,tq));socle.rotation.y=world.rotation.y;socle.position.y=world.position.y-.012-e*8-ss(.02,-.3,st.pit)*3;
    R.clear();R.render(FS,FC);R.clearDepth();R.render(S,C)});
});

/* ================= cuir d'Italie : le texte s'allume mot a mot ================= */
const ita=$('#italie');if(ita&&!calm){const p=$('.mots',ita),t=p.textContent;p.innerHTML='';const w=t.split(' ').map(x=>{const s=document.createElement('span');s.textContent=x+' ';p.append(s);return s}),h=$('h2',ita),bg=$('.istage',ita),a=$('.itx a',ita),v=seen(ita);
  loop(v,()=>{const r=ita.getBoundingClientRect(),k=clamp(-r.top/(r.height-innerHeight),0,1),e=clamp(1-r.top/innerHeight,0,1);h.style.transform=`translateY(${(1-ss(.35,1,e))*(innerWidth<=760||innerWidth/innerHeight<.95?14:60)}px)`;h.style.opacity=ss(.3,.9,e);bg.style.setProperty('--z',1.0+.5*k);bg.style.setProperty('--k',k);const n=ss(.02,.78,k)*0+clamp((k-.03)/.75,0,1)*(w.length+4);w.forEach((s,i)=>s.style.opacity=.16+.84*clamp((n-i)/4,0,1));a.style.opacity=ss(.8,.9,k)})}

