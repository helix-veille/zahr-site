// Le jeu de la Maison ZAHR : la chasse aux trèfles et le son.
// Chargé après le script de monde/index.html, dont il partage les variables (T, scene, pos, free, cfg, exits, ZONES, zone…).
// Trois trèfles par pièce, placés aux endroits accessibles les plus éloignés les uns des autres ; le troisième est en hauteur
// et demande un saut. Ce qui est trouvé est gardé dans le navigateur. Le trèfle est celui du logo, extrudé (aucun autre dessin).
window.jeu=(()=>{
 const CHASSE=false   // chasse aux trèfles : retirée à la demande du propriétaire (remettre true pour la rejouer)
 const PAR=3,TOTAL=PAR*Object.keys(ZONES).length,D=Math.PI/180
 let pris={};try{pris=JSON.parse(localStorage.getItem('zahr-trefles')||'{}')}catch(e){}
 const ici=()=>pris[zone]||(pris[zone]=[]),compte=()=>Object.values(pris).reduce((a,l)=>a+l.length,0)
 const liste=[];let aideSaut=false

 // --- interface ---
 const LOGO='<svg viewBox="0 0 256 256"><path fill="currentColor" d="M128.0 120.0L103.73 82.87A29 29 0 1 1 152.27 82.87Z M136.0 128.0L173.13 103.73A29 29 0 1 1 173.13 152.27Z M128.0 136.0L152.27 173.13A29 29 0 1 1 103.73 173.13Z M120.0 128.0L82.87 152.27A29 29 0 1 1 82.87 103.73Z"/></svg>'
 const st=document.createElement('style');st.textContent=`
#chasse{position:fixed;left:14px;top:46px;display:flex;align-items:center;gap:9px;padding:7px 13px 7px 9px;border:1px solid #6a523899;border-radius:999px;background:#0f0c09b8;backdrop-filter:blur(6px);z-index:3;color:#e9c88f;font-size:13px;letter-spacing:.06em}
#chasse svg{width:20px;height:20px}#chasse b{font-weight:500;color:#fff}#chasse small{opacity:.7;font-size:11px}
#chasse.plus svg{animation:trefle .7s}@keyframes trefle{40%{transform:scale(1.7) rotate(90deg)}}
#toast{position:fixed;left:50%;top:22%;transform:translate(-50%,8px);padding:10px 20px;border-radius:999px;background:#0f0c09d8;border:1px solid #d9b27a88;color:#f3e2c2;font-size:14px;letter-spacing:.08em;opacity:0;transition:opacity .35s,transform .35s;z-index:5;pointer-events:none;text-align:center;max-width:86vw}
#toast.on{opacity:1;transform:translate(-50%,0)}
body.cine #chasse,body.cine #toast{display:none!important}`
 document.head.append(st)
 const hud=document.createElement('div');hud.id='chasse';hud.innerHTML=LOGO+'<b></b><small></small>';document.body.append(hud);if(!CHASSE)hud.style.display='none'
 const toast=document.createElement('div');toast.id='toast';document.body.append(toast);let tt=0
 function dire(txt,ms=2600){toast.textContent=txt;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),ms)}
 function afficher(){hud.children[1].textContent=compte()+' / '+TOTAL;hud.children[2].textContent=Z.nom+' · '+ici().length+'/'+PAR}
 const bSon=document.createElement('button');bSon.id='son';$('bar').append(bSon)

 // --- son ---
 const S={ctx:null,gain:null,buf:{},pret:false,coupe:localStorage.getItem('zahr-son')==='0',boucles:[]}
 const NOMS=['pas_1','pas_2','pas_3','pas_4','pas_5','pas_gravier_1','pas_gravier_2','pas_gravier_3','pas_gravier_4','saut','trefle','victoire','porte','clic']
 const AMBS={jardin:[['amb_jardin',1.5],['amb_grillons',.3],['feu',.35]],warehouse:[['amb_garage',1.6]],salon:[['amb_interieur',1.4],['feu',.5]],galerie:[['amb_interieur',1.4],['feu',.4]]},amb=()=>AMBS[zone]||[['amb_interieur',1.4]]
 const lire=n=>fetch('../assets/sons/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>S.ctx.decodeAudioData(b)).then(b=>S.buf[n]=b).catch(()=>{})
 function etatSon(){bSon.textContent=S.coupe?'Son · Coupé':'Son · Activé';const fv=document.getElementById('film');if(fv&&!fv.paused)fv.muted=S.coupe;if(S.gain)S.gain.gain.value=S.coupe?0:1}
 async function sonInit(){if(S.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;S.ctx=new C;S.gain=S.ctx.createGain();S.gain.connect(S.ctx.destination);etatSon()
  await Promise.all([...NOMS,'amb_interieur','amb_jardin','amb_grillons','amb_garage','feu'].map(lire));S.pret=true;ambiance()
  son('porte',.55)}
 // ambiance de la pièce où l'on se trouve : fondu d'une pièce à l'autre, sans coupure si elle est la même
 function ambiance(){if(!S.pret)return;const L=amb(),cle=JSON.stringify(L);if(cle===S.cle)return;S.cle=cle;const t=S.ctx.currentTime
  for(const o of S.boucles){o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(0,t+1.2);o.s.stop(t+1.3)}S.boucles=[]
  for(const [n,v] of L){if(!S.buf[n])continue;const s=S.ctx.createBufferSource(),g=S.ctx.createGain();s.buffer=S.buf[n];s.loop=true;g.gain.value=0;g.gain.linearRampToValueAtTime(v,t+1.8);s.connect(g).connect(S.gain);s.start();S.boucles.push({s,g})}}
 function son(n,vol=1,rate=1){if(!S.pret||S.coupe||!S.buf[n]||S.ctx.state!=='running')return;const s=S.ctx.createBufferSource(),g=S.ctx.createGain();s.buffer=S.buf[n];s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(S.gain);s.start()}
 // le navigateur n'autorise le son qu'après un premier geste ; d'une pièce à l'autre il est en général repris sans attendre
 const reveil=()=>{sonInit().then(()=>{if(S.ctx&&S.ctx.state!=='running')S.ctx.resume()})};addEventListener('pointerdown',reveil);addEventListener('keydown',reveil)
 try{sonInit().catch(()=>{})}catch(e){}
 addEventListener('keydown',e=>{if(e.repeat||cine)return;const k=e.key.toLowerCase();if(k==='e')$('decouvrir').click();if(k==='m')bSon.click()})
 bSon.onclick=()=>{S.coupe=!S.coupe;localStorage.setItem('zahr-son',S.coupe?'0':'1');etatSon();son('clic',.5)};etatSon()

 // --- trèfles ---
 function trefleGeo(){const sh=[];for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),R=(x,y)=>[x*c-y*s,x*s+y*c],p=new T.Shape
   let q=R(0,8);p.moveTo(q[0],q[1]);q=R(-24.27,45.13);p.lineTo(q[0],q[1]);q=R(0,61);p.absarc(q[0],q[1],29,213.18*D+a,-33.18*D+a,true);p.closePath();sh.push(p)}
  const g=new T.ExtrudeGeometry(sh,{depth:12,bevelEnabled:true,bevelThickness:5,bevelSize:4,bevelSegments:4,curveSegments:24});g.center();g.scale(.0021,.0021,.0021);return g}
 function halo(){const c=document.createElement('canvas');c.width=c.height=128;const b=c.getContext('2d'),g=b.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,140,.9)');g.addColorStop(.35,'rgba(255,170,70,.28)');g.addColorStop(1,'rgba(255,150,40,0)');b.fillStyle=g;b.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
 function places(){   // cases accessibles depuis le départ, puis les plus éloignées les unes des autres
  const s=.5,sx=cfg.spawn[0],sz=-cfg.spawn[1],L=70,vu=new Set,file=[[0,0]],ok=[];vu.add('0,0')
  const loin=(x,z)=>{for(const e of cfg.exits||[])if(x>e.box[0]-1.6&&x<e.box[1]+1.6&&-z>e.box[2]-1.6&&-z<e.box[3]+1.6)return false;return true}
  while(file.length){const [i,j]=file.shift(),x=sx+i*s,z=sz+j*s;let libre=true
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b,k=u+','+v;if(Math.abs(u)>L||Math.abs(v)>L)continue;if(!free(sx+u*s,sz+v*s)){libre=false;continue}if(!vu.has(k)){vu.add(k);file.push([u,v])}}
   if(libre&&free(x+s,z+s)&&free(x-s,z-s)&&free(x+s,z-s)&&free(x-s,z+s)&&loin(x,z)&&Math.hypot(i,j)*s>3)ok.push([x,z,Math.hypot(i,j)*s])}
  const choix=[];for(let n=0;n<PAR&&ok.length;n++){let m=0;for(let i=1;i<ok.length;i++)if(ok[i][2]>ok[m][2])m=i;const c=ok[m];choix.push(c);for(const o of ok)o[2]=Math.min(o[2],Math.hypot(o[0]-c[0],o[1]-c[1]))}
  return choix}
 function init(){if(!CHASSE)return;const geo=trefleGeo(),tx=halo(),deja=ici(),E=1/cfg.exposure
  const or=new T.MeshStandardMaterial({color:new T.Color(1,.62,.16),metalness:1,roughness:.22,envMap:studio(),envMapIntensity:1.7*E,emissive:new T.Color(1,.5,.08),emissiveIntensity:.1*E,defines:{STANDARD:'',SANS_BOITE:''}})
  places().forEach((p,k)=>{if(deja.includes(k))return;const h=k===PAR-1?2.25:1.15,g=new T.Group;g.position.set(p[0],h,p[1])
   const m=new T.Mesh(geo,or);g.add(m)
   const sp=new T.Sprite(new T.SpriteMaterial({map:tx,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5,color:new T.Color(E,E,E)}));sp.scale.set(.95,.95,1);g.add(sp)
   const col=new T.Mesh(new T.CylinderGeometry(.012,.012,h+1.6,8,1,true),new T.MeshBasicMaterial({color:new T.Color(1,.62,.22).multiplyScalar(E),transparent:true,opacity:.26,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));col.position.y=(1.6-h)/2+.0;g.add(col)
   scene.add(g);liste.push({k,g,m,sp,h,x:p[0],z:p[1],ph:k*2.1})})
  afficher()}
 function fin(){const f=typeof offres==='object'&&offres&&offres.hall,c=f&&(f.ctas||[]).find(c=>/projet/i.test(c[0])),a=c?c[1]:'',lien=a.startsWith('lien:')?a.slice(5):a.startsWith('demo:')?'https://zahr.fr'+a.slice(5):SITE
  $('carte').innerHTML='<button class="x" aria-label="Fermer">×</button><small>Chasse aux trèfles</small><h2>'+TOTAL+' trèfles sur '+TOTAL+'.</h2><p>Ici, la chance se construit, et vous venez de le prouver : vous avez fait le tour complet de la Maison ZAHR.</p><div class="ctas"><a class="cta" target="_blank" rel="noopener" href="'+lien+'">Parlons de votre projet</a><a class="cta" href="#" id="rejouer">Rejouer</a></div>'
  $('carte').querySelector('.x').onclick=()=>$('carte').classList.add('off');$('rejouer').onclick=e=>{e.preventDefault();localStorage.removeItem('zahr-trefles');location.reload()};$('carte').classList.remove('off')}
 let pasN=0
 function tick(t,dt,vitesse,entree){
  // champ de vision : il s'ouvre un peu en course
  const fv=58+(vitesse>4?7:0);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix()}
  // pas : un son à chaque appui, calé sur le balancement de la marche
  const n=Math.floor(bob/Math.PI);if(n!==pasN){pasN=n;if(saut<=0&&entree>.05){const g=zone==='jardin';son(g?'pas_gravier_'+(1+(Math.random()*4|0)):'pas_'+(1+(Math.random()*5|0)),(g?.3:.42)*(vitesse>4?1.35:1),.92+Math.random()*.16)}}
  for(let i=liste.length-1;i>=0;i--){const o=liste[i];o.m.rotation.y=t*.0016+o.ph;o.g.position.y=o.h+Math.sin(t*.0022+o.ph)*.06;o.sp.material.opacity=.42+.12*Math.sin(t*.004+o.ph)
   const d=Math.hypot(pos.x-o.x,pos.z-o.z);if(d>.85)continue
   if(o.h>1.7&&saut<o.h-1.95){if(!aideSaut){aideSaut=true;dire('Celui-ci est en hauteur : sautez pour l’attraper',3200)}continue}
   scene.remove(o.g);liste.splice(i,1);ici().push(o.k);localStorage.setItem('zahr-trefles',JSON.stringify(pris));afficher();hud.classList.remove('plus');void hud.offsetWidth;hud.classList.add('plus')
   const tot=compte();if(tot>=TOTAL){son('victoire',.9);dire('Les '+TOTAL+' trèfles sont réunis',4000);setTimeout(fin,1200)}
   else if(ici().length>=PAR){son('trefle',.8);setTimeout(()=>son('trefle',.7,1.26),160);dire(Z.nom+' : les '+PAR+' trèfles sont trouvés')}
   else{son('trefle',.8);dire('Trèfle trouvé · '+Z.nom+' '+ici().length+'/'+PAR)}}}
 return{init,tick,son,dire,piece:doux=>{ambiance();if(doux)son('porte',.22,1.15);if(CHASSE)afficher()},liste,places,etat:()=>({pris,total:compte(),reste:liste.map(o=>[+o.x.toFixed(2),+o.z.toFixed(2),o.h]),son:S.ctx&&S.ctx.state,pret:S.pret})}
})()
