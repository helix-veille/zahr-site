// Atmosphère de la Maison ZAHR : brume légère, rayons de lumière et poussière en suspension, pièce par pièce.
// Chargé après monde/index.html, dont il partage les variables (T, quality, pos, ici).
// Réglages en repère Blender (x, y, hauteur). rayons : [x, y, haut, bas, rayon en haut, rayon en bas, couleur, force].
window.atmo=(()=>{
 const AMBRE=[1,.62,.3],ROSE=[1,.42,.62]
 const REGL={
  hall:{brume:[[.5,.26,.12],.016],poussiere:[AMBRE,260],rayons:[[0,0,8.4,0,.7,2.6,AMBRE,.011],[-6.8,-3,8.4,0,.3,1.3,AMBRE,.008],[6.8,5,8.4,0,.3,1.3,AMBRE,.008]]},
  warehouse:{brume:[[.5,.22,.32],.005],poussiere:[ROSE,300],rayons:[-7.15,0,7.15].flatMap(x=>[-5.4,5.4].map(y=>[x,y,8.5,0,3.1,4.4,ROSE,.007]))},
  jardin:{brume:[[.03,.06,.16],.007]}}
 const rayons=[],nuages=[]
 const RAYON={transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying vec3 vN;varying vec3 vV;varying float vH;void main(){vH=uv.y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 c;uniform float f;uniform float t;varying vec3 vN;varying vec3 vV;varying float vH;void main(){float bord=pow(abs(dot(normalize(vN),normalize(vV))),2.2);float h=smoothstep(0.,.25,vH)*mix(.35,1.,vH)*smoothstep(1.,.92,vH);float v=.85+.15*sin(t*.6+vH*5.);gl_FragColor=vec4(c*f*bord*h*v,1.);}'}
 function init(R){const G=REGL[R.nom];if(!G||quality==='low')return;const E=1/R.cfg.exposure
  if(G.brume){const [c,d]=G.brume;R.fog=new T.FogExp2(new T.Color(c[0]*.08*E,c[1]*.08*E,c[2]*.08*E),d)}
  for(const [x,y,z1,z0,r1,r0,c,f] of G.rayons||[]){const m=new T.ShaderMaterial({...RAYON,uniforms:{c:{value:new T.Color(...c)},f:{value:f*E*4},t:{value:0}}})
   const g=new T.Mesh(new T.CylinderGeometry(r1,r0,z1-z0,40,1,true),m);g.position.set(x,(z1+z0)/2,-y);g.renderOrder=5;R.g.add(g);rayons.push(m)}
  if(G.poussiere){const [c,n]=G.poussiere,p=new Float32Array(n*3),vit=new Float32Array(n*3)
   for(let i=0;i<n;i++){p[i*3]=R.p0.x+(Math.random()-.5)*14;p[i*3+1]=.2+Math.random()*4.5;p[i*3+2]=R.p0.z+(Math.random()-.5)*14;vit[i*3]=(Math.random()-.5)*.06;vit[i*3+1]=(Math.random()-.5)*.03;vit[i*3+2]=(Math.random()-.5)*.06}
   const cv=document.createElement('canvas');cv.width=cv.height=32;const b=cv.getContext('2d'),gr=b.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=gr;b.fillRect(0,0,32,32)
   const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3))
   const grains=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(cv),size:.028,sizeAttenuation:true,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,color:new T.Color(c[0]*E,c[1]*E,c[2]*E),fog:false}));grains.frustumCulled=false;R.g.add(grains);nuages.push({R,grains,vit})}}
 function tick(t,dt){for(const m of rayons)m.uniforms.t.value=t*.001
  for(const o of nuages){if(o.R!==ici)continue;const a=o.grains.geometry.attributes.position,p=a.array,vit=o.vit   // la poussière suit le joueur : un grain qui sort du volume rentre par le côté opposé
   for(let i=0;i<p.length;i+=3){p[i]+=vit[i]*dt;p[i+1]+=vit[i+1]*dt;p[i+2]+=vit[i+2]*dt
    if(p[i]-pos.x>7)p[i]-=14;else if(p[i]-pos.x<-7)p[i]+=14;if(p[i+2]-pos.z>7)p[i+2]-=14;else if(p[i+2]-pos.z<-7)p[i+2]+=14;if(p[i+1]>4.7)p[i+1]=.2;else if(p[i+1]<.2)p[i+1]=4.7}
   a.needsUpdate=true}}
 return{init,tick}
})()
