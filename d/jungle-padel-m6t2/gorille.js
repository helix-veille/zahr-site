/* Gorille 3D de l'accueil : three.js r128 + gorille.json, rotation au doigt ou à la souris */
/* hero 3D mascot: chrome gorilla (real mesh), reflections from the club photo */
(function(){
const box=document.getElementById('g3d');if(!box)return;const cv=box.querySelector('canvas');
function load(src){return new Promise((ok,ko)=>{const t=document.createElement('script');t.src=src;t.onload=ok;t.onerror=ko;document.head.appendChild(t)})}
const start=()=>Promise.all([window.THREE?0:load('three.min.js'),fetch('gorille.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const b=atob(j.data),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer})]).then(([_,buf])=>{
  const T=THREE,dv=new DataView(buf),nv=dv.getUint32(0,true),ni=dv.getUint32(4,true);
  const q=new Int16Array(buf,8,nv*3),pos=new Float32Array(nv*3);for(let i=0;i<q.length;i++)pos[i]=q[i]/32767;
  const io=8+nv*6+((nv*6)%4?2:0),idx=nv>65535?new Uint32Array(buf,io,ni):new Uint16Array(buf,io,ni);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
  const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,.1,5.1);cam.lookAt(0,0,0);
  const mat=new T.MeshStandardMaterial({color:0xe9eef5,metalness:1,roughness:.1,envMapIntensity:1.35});
  const m=new T.Mesh(g,mat),piv=new T.Group();piv.add(m);sc.add(piv);
  new T.TextureLoader().load((matchMedia('(max-width:700px)').matches?'hero-court-m.jpg':'hero-court.jpg'),tx=>{tx.mapping=T.EquirectangularReflectionMapping;tx.encoding=T.sRGBEncoding;const pm=new T.PMREMGenerator(r);mat.envMap=pm.fromEquirectangular(tx).texture;mat.needsUpdate=true;tx.dispose();pm.dispose();box.classList.add('on')});
  [[0xF59A2C,3.2,-2.4,1.2,2],[0x4FA0D8,3,2.6,1.6,1.6],[0xE4452C,1.6,0,-1.2,-2.4],[0xffffff,1.2,0,3,2.5]].forEach(([c,i,x,y,z])=>{const l=new T.PointLight(c,i,14);l.position.set(x,y,z);sc.add(l)});
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ry=-.75,vy=0,drag=false,lx=0,tilt=0,tt=0,vis=true,t0=performance.now(),last=t0;
  function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  size();addEventListener('resize',size);
  const X=e=>(e.touches&&e.touches[0]?e.touches[0].clientX:e.clientX);
  const dn=e=>{drag=true;lx=X(e);vy=0;box.classList.add('used');if(e.type==='mousedown')e.preventDefault()};
  const mv=e=>{if(!drag)return;const x=X(e),d=(x-lx)*.012;if(!isFinite(d))return;ry+=d;vy=d;lx=x};
  const upp=()=>{drag=false};
  if(window.PointerEvent){box.addEventListener('pointerdown',dn);addEventListener('pointermove',mv,{passive:true});addEventListener('pointerup',upp);addEventListener('pointercancel',upp)}
  else{box.addEventListener('mousedown',dn);addEventListener('mousemove',mv);addEventListener('mouseup',upp);box.addEventListener('touchstart',dn,{passive:true});addEventListener('touchmove',mv,{passive:true});addEventListener('touchend',upp)}
  box.addEventListener('dragstart',e=>e.preventDefault());
  box.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){ry-=e.deltaX*.004;box.classList.add('used');e.preventDefault()}},{passive:false});
  addEventListener('pointermove',e=>{tt=(e.clientY/innerHeight-.5)*.18},{passive:true});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)requestAnimationFrame(loop)}).observe(box);
  function loop(now){if(!vis)return;const dt=Math.min(.05,(now-last)/1000);last=now;
    const k=Math.min(1,(now-t0)/1800),e=1-Math.pow(1-k,3);
    if(!drag){vy*=.94;ry+=vy+(RM?0:dt*.32)}
    tilt+=(tt-tilt)*.05;piv.rotation.set(tilt,ry+(1-e)*-2.2,0);piv.position.y=(1-e)*-.5+(RM?0:Math.sin(now*.0011)*.025);piv.scale.setScalar(.82+.18*e);
    r.render(sc,cam);requestAnimationFrame(loop)}
  requestAnimationFrame(loop);window.jp3d={nv,ni,get ry(){return ry}};
}).catch(()=>{box.remove()});
if(document.readyState==='complete')start();else addEventListener('load',start);
})();
