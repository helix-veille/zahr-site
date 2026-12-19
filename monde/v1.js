// La V1 dans la villa : sites exemples à ouvrir depuis les tableaux, écrans interactifs (robots, démo, devis),
// formules, questions fréquentes. Chargé après jeu.js ; partage les variables de monde/index.html
// (T, r, cam, pos, yaw, keys, ROOMS, ZONES, zone, go, $…). Les contenus viennent de v1-donnees.js (tools/v1.mjs).
// Tout s'ouvre par-dessus la visite : en fermant, on est exactement là où on s'était arrêté.
window.v1=(()=>{
 const D=window.V1D;if(!D)return null
 const {SITES,adresse,PLUS,VIT,offers,types,times,legalCopy,photos}=D
 const tactile=matchMedia('(pointer:coarse)').matches
 let ouvert=false,liked=-1,choice=-1,cible=null;const brief={}

 // --- interface ---
 const st=document.createElement('style');st.textContent=`
#v1{position:fixed;inset:0;z-index:20;display:none;place-items:center;background:#050403c8;backdrop-filter:blur(7px)}
#v1.on{display:grid}#v1 *{box-sizing:border-box}
#v1 .feuille{position:relative;width:min(680px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#100c09f7;border:1px solid #6a5238;border-radius:16px;padding:18px 20px 20px;color:#f3e7d3;font-size:15px;line-height:1.55;animation:v1ouvre .32s cubic-bezier(.2,.8,.2,1);overscroll-behavior:contain}
#v1 .feuille.large{width:min(1120px,calc(100vw - 24px))}
@keyframes v1ouvre{from{opacity:0;transform:scale(.9) translateY(14px)}}
#v1 .tete{display:flex;align-items:center;gap:10px;margin:-4px 0 10px;position:sticky;top:-18px;background:#100c09;padding:8px 0;z-index:2}
#v1 .tete svg{width:22px;height:22px;flex:none}#v1 .tete b{flex:1;letter-spacing:.22em;text-transform:uppercase;font-weight:500;font-size:12px;color:#d9b27a}
#v1 .x{background:none;border:1px solid #6a5238;border-radius:999px;width:34px;height:34px;font-size:19px;line-height:1;color:inherit;cursor:pointer}
#v1 h2{font-size:21px;font-weight:500;margin:2px 0 10px}#v1 h3{font-size:15px;font-weight:600;margin:16px 0 4px;color:#e9c88f}
#v1 p{margin:0 0 10px;opacity:.9}#v1 ul{margin:0 0 10px;padding-left:20px}#v1 li{margin:2px 0}
#v1 .sur{letter-spacing:.2em;text-transform:uppercase;font-size:11px;color:#d9b27a}
#v1 .arabe{font-size:54px;line-height:1.2;color:#e9c88f;text-align:center;margin:4px 0 10px}
#v1 .sens{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}#v1 .sens div,#v1 .piste,#v1 .docu,#v1 .idm,#v1 .insta{border:1px solid #6a523899;border-radius:12px;padding:10px 12px;background:#1a140f}
#v1 .sens small,#v1 .piste small{display:block;letter-spacing:.16em;text-transform:uppercase;font-size:10px;color:#d9b27a}
#v1 details{border-top:1px solid #6a523866;padding:9px 0}#v1 summary{cursor:pointer;font-weight:500}#v1 details p{margin:8px 0 0}
#v1 .fin,#v1 .fictif{font-size:12.5px;opacity:.65}
#v1 .ctas{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
#v1 .btn,#v1 .menu button,#v1 .onglets2 button{background:#1a140f;border:1px solid #6a5238;border-radius:10px;padding:9px 14px;color:inherit;font:inherit;font-size:14px;cursor:pointer;text-decoration:none;display:inline-block}
#v1 .btn:hover,#v1 .menu button:hover{border-color:#d9b27a}#v1 .btn.plein{background:#d9b27a;border-color:#d9b27a;color:#14100c;font-weight:600}
#v1 .menu button{display:flex;justify-content:space-between;width:100%;margin:5px 0;text-align:left}
#v1 .grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}#v1 .grille a{border:1px solid #6a5238;border-radius:10px;padding:8px 10px;color:inherit;text-decoration:none}
#v1 .onglets2{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}#v1 .onglets2 button{padding:6px 12px;border-radius:999px}#v1 .onglets2 [aria-pressed=true]{background:#d9b27a;border-color:#d9b27a;color:#14100c;font-weight:600}
#v1 .anime>*{animation:v1monte .5s both}#v1 .anime>:nth-child(2){animation-delay:.5s}#v1 .anime>:nth-child(3){animation-delay:1.1s}#v1 .anime>:nth-child(4){animation-delay:1.8s}#v1 .anime>:nth-child(5){animation-delay:2.5s}
#v1 .anime.lent>:nth-child(2){animation-delay:.8s}#v1 .anime.lent>:nth-child(3){animation-delay:1.7s}#v1 .anime.lent>:nth-child(4){animation-delay:2.7s}
@keyframes v1monte{from{opacity:0;transform:translateY(12px)}}
#v1 .flux{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:10px}#v1 .flux b{border:1px solid #d9b27a88;border-radius:999px;padding:4px 12px;font-weight:500;font-size:13px}#v1 .flux i{width:22px;height:1px;background:#d9b27a}#v1 .flux i:after{content:'›';position:relative;top:-11px;left:15px;color:#d9b27a;font-style:normal}
#v1 .piste{margin:8px 0}#v1 .piste em{float:right;font-style:normal;background:#d9b27a;color:#14100c;border-radius:999px;padding:0 8px;font-weight:700;letter-spacing:0}#v1 .piste b{display:block;font-weight:500}#v1 .piste span{font-size:13px;opacity:.7}
#v1 .notif{display:flex;gap:10px;align-items:center;margin:10px 0;border-radius:14px;padding:10px 12px;background:#f3e7d3;color:#14100c}#v1 .notif u{text-decoration:none;font-size:20px;width:34px;height:34px;display:grid;place-items:center;background:#14100c;color:#e9c88f;border-radius:9px;flex:none}#v1 .notif small{display:block;font-size:11px;opacity:.6}#v1 .notif b{display:block}
#v1 .bul{max-width:82%;padding:10px 12px;border-radius:14px 14px 14px 4px;background:#2a2118;margin:7px 0}#v1 .bul.r{margin-left:auto;width:max-content;border-radius:14px 14px 4px 14px;background:#d9b27a;color:#14100c;font-weight:600}
#v1 .docu{margin:8px 0;padding:0;overflow:hidden}#v1 .docu>div{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #6a523855}#v1 .docu .dh{background:#2a2118;font-weight:600}#v1 .docu i{width:60px;height:7px;border-radius:4px;background:#d9b27a66}#v1 .docu footer{padding:8px 12px;font-size:12.5px;opacity:.7}
#v1 .etoiles{color:#e9c88f;font-size:24px;letter-spacing:4px;margin:6px 0}
#v1 .idm{display:flex;align-items:center;gap:12px;margin:8px 0}#v1 .idm>svg,#v1 .idm>img{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none}#v1 .idm b,#v1 .idm small{display:block}#v1 .idm small{opacity:.7;font-size:12.5px}#v1 .teintes{display:flex;gap:5px;margin-top:6px}#v1 .teintes i{width:20px;height:20px;border-radius:50%;border:1px solid #fff3}
#v1 .insta .ih{display:flex;align-items:center;gap:10px;margin-bottom:10px}#v1 .insta .ih svg{width:40px;height:40px}#v1 .insta small{display:block;opacity:.7;font-size:12.5px}#v1 .grille9{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#v1 .grille9 img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:4px}
#v1 .cartes{display:grid;grid-template-columns:1fr 1fr;gap:10px}#v1 .cartes img{width:100%;height:auto;border-radius:10px}
#v1 .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}#v1 .tiles .btn{padding:0 0 8px;overflow:hidden;text-align:left}#v1 .tiles img{width:100%;aspect-ratio:3/4;object-fit:cover;object-position:top;display:block;margin-bottom:6px}#v1 .tiles b,#v1 .tiles p{display:block;margin:0 10px;font-size:13.5px}#v1 .tiles p{opacity:.65;font-size:12px}
#v1 .compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-bottom:10px}#v1 .compare article{border:1px solid #6a5238;border-radius:12px;padding:12px;background:#1a140f}#v1 .compare h2{font-size:17px}
#v1 iframe{width:100%;height:min(66dvh,760px);border:0;border-radius:10px;background:#fff;display:block}
#v1 label{display:block;font-size:13px;color:#d9b27a;margin:10px 0 0}#v1 select,#v1 input,#v1 textarea{display:block;width:100%;margin-top:4px;background:#1a140f;border:1px solid #6a5238;border-radius:9px;padding:9px 10px;color:#f3e7d3;font:inherit;font-size:16px}#v1 textarea{min-height:76px;resize:vertical}
#v1 #draft{white-space:pre-wrap;overflow-wrap:anywhere;border-left:2px solid #d9b27a;padding:6px 10px;margin:12px 0;background:#1a140f;border-radius:0 9px 9px 0;font-size:14px}
@media(max-height:520px){#v1 .feuille,#v1 .feuille.large{width:calc(100vw - 12px);max-height:calc(100dvh - 12px);padding:10px 12px 12px;border-radius:12px}#v1 .tete{top:-10px;margin:0 0 6px;padding:4px 0}#v1 iframe{height:calc(100dvh - 128px);min-height:190px}#v1 .ctas{flex-wrap:nowrap;overflow-x:auto;margin-top:8px}#v1 .ctas .btn{white-space:nowrap;flex:none;padding:7px 12px}#v1 h2{font-size:18px}}
#viser{position:fixed;left:50%;bottom:78px;transform:translate(-50%,10px);z-index:6;display:flex;align-items:center;gap:9px;padding:9px 16px 9px 10px;border-radius:999px;border:1px solid #d9b27a;background:#0f0c09e6;color:#f3e7d3;font:inherit;font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;max-width:calc(100vw - 30px);white-space:nowrap}
#viser.on{opacity:1;transform:translate(-50%,0);pointer-events:auto;cursor:pointer}
#viser kbd{font:inherit;font-weight:700;background:#d9b27a;color:#14100c;border-radius:7px;min-width:26px;height:26px;display:grid;place-items:center;padding:0 7px;font-size:13px}
#viser small{opacity:.65;overflow:hidden;text-overflow:ellipsis}
body.cine #viser{display:none!important}`
 document.head.append(st)
 const TREFLE='<svg viewBox="40 40 176 176" aria-hidden="true"><path fill="#E4D1AB" d="M128.0 120.0L103.73 82.87A29 29 0 1 1 152.27 82.87Z M136.0 128.0L173.13 103.73A29 29 0 1 1 173.13 152.27Z M128.0 136.0L152.27 173.13A29 29 0 1 1 103.73 173.13Z M120.0 128.0L82.87 152.27A29 29 0 1 1 82.87 103.73Z"/></svg>'
 const fond=document.createElement('div');fond.id='v1';fond.innerHTML='<div class="feuille" role="dialog" aria-modal="true"><div class="tete">'+TREFLE+'<b></b><button class="x" aria-label="Fermer">×</button></div><div class="corps"></div></div>';document.body.append(fond)
 const feuille=fond.firstChild,corps=feuille.querySelector('.corps'),titre=feuille.querySelector('.tete b')
 const viser=document.createElement('button');viser.id='viser';document.body.append(viser)

 const btn=(a,l,c='')=>'<button class="btn '+c+'" data-agit="'+a+'">'+l+'</button>'
 const ask=()=>'<div class="ctas">'+btn('devis','Demander un devis','plein')+'</div>'
 function sheet(t,html,large){titre.textContent=t;corps.innerHTML=html;feuille.classList.toggle('large',!!large);feuille.scrollTop=0
  for(const a of corps.querySelectorAll('a[href^="http"]')){a.target='_blank';a.rel='noopener'}
  if(!ouvert){ouvert=window.v1ouvert=true;fond.classList.add('on');for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();$('carte').classList.add('off');viser.classList.remove('on')
   try{history.pushState({v1:1},'')}catch(e){}window.jeu&&jeu.son&&jeu.son('clic',.4)}
  else{feuille.style.animation='none';void feuille.offsetWidth;feuille.style.animation=''}}
 function fermer(parRetour){if(!ouvert)return;ouvert=window.v1ouvert=false;fond.classList.remove('on');corps.innerHTML='';if(!parRetour&&history.state&&history.state.v1)try{history.back()}catch(e){}}
 addEventListener('popstate',()=>fermer(true))
 feuille.querySelector('.x').onclick=()=>fermer();fond.addEventListener('pointerdown',e=>{if(e.target===fond)fermer()})

 function demo(url,t){sheet(t,'<iframe title="'+t+'" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" src="'+url+'"></iframe><div class="ctas"><a class="btn" target="_blank" rel="noopener" href="'+url+'">Plein écran ↗</a></div>',true)}
 const ZONE_DE={'va:ga1':'warehouse','va:g1':'galerie','va:j1':'jardin'}
 function act(a){if(!a)return
  if(ZONE_DE[a]){fermer();return go(ZONE_DE[a])}
  if(a==='compare')return sheet('Les formules','<div class="compare">'+offers.slice(0,3).map((o,i)=>'<article>'+o.h.split('<p class="fin">')[0].replace(/<div class="sur">.*?<\/div>/,'')+btn('choose'+i,'Choisir '+o.t.split(' ·')[0],'plein')+'</article>').join('')+'</div><p class="fin">Hébergement, nom de domaine, sécurité et suivi : 1ʳᵉ année incluse, puis 100 €/an. Acompte de 30 %, solde à la mise en ligne.</p><div class="ctas">'+btn('offer3','Outils, robots et identité')+btn('plus:savoir','Bon à savoir')+'</div>',true)
  if(a.startsWith('choose')){choice=+a.slice(6);return quote()}
  if(a.startsWith('offer')){const i=+a.slice(5);return sheet('Warehouse · tarifs',offers[i].h.replace(/<div class="ctas">.*$/,'')+'<div class="ctas">'+btn(i===3?'devis':'choose'+i,'Demander mon devis','plein')+btn('compare','Comparer les formules')+'</div>')}
  if(a==='parcours')return act('site0')
  if(a==='sites')return sheet('Les 24 sites','<div class="tiles">'+SITES.map(([id,n,m],i)=>btn('site'+i,'<img loading="lazy" alt="" src="'+photos[id]+'"><b>'+n+'</b><p>'+m+'</p>')).join('')+'</div>',true)
  if(a.startsWith('site')){liked=+a.slice(4);const s=SITES[liked];demo(adresse(s[0]),s[1]+' · '+s[2]);corps.querySelector('.ctas').insertAdjacentHTML('beforeend',btn('site'+((liked+23)%24),'← Précédent')+btn('site'+((liked+1)%24),'Suivant →')+btn('sites','Les 24 sites')+btn('devis','Je veux un site comme celui-ci','plein'));return}
  if(a.startsWith('demo:'))return demo(D.base+a.slice(5),'ZAHR Pilote · démonstration')
  if(a.startsWith('vit:')&&VIT[a.slice(4)])return sheet('ZAHR',VIT[a.slice(4)]()+ask())
  if(a.startsWith('plus:')&&PLUS[a.slice(5)])return sheet('ZAHR',PLUS[a.slice(5)]+ask())
  if(a==='legal:cgv')return sheet('Conditions de vente',legalCopy)
  if(a.startsWith('legal:'))return window.open(D.base+'/'+a.slice(6)+'.html','_blank','noopener')
  if(a.startsWith('lien:'))return window.open(a.slice(5),'_blank','noopener')
  if(a==='contact'||a==='devis')return quote()}
 function quote(){
  const sel=(id,ls)=>'<select id="q-'+id+'">'+ls.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>'
  sheet('Votre projet','<h2>Composer mon devis</h2><label>Que souhaitez-vous ?'+sel('kind',types)+'</label>'+(liked>=0?'<p style="margin-top:10px">Inspiration · '+SITES[liked][1]+' '+btn('remove','Retirer')+'</p>':'')+'<label>Votre activité<input id="q-activity" placeholder="Restaurant" maxlength="80" autocomplete="off"></label><label>Votre ville<input id="q-city" placeholder="Hyères" maxlength="60" autocomplete="off"></label><label>Pour quand ?'+sel('when',times)+'</label><label>Précisions<textarea id="q-details" maxlength="800"></textarea></label><p id="draft"></p><div class="ctas"><a class="btn plein" id="q-wa" rel="noopener" target="_blank">Envoyer sur WhatsApp ↗</a><a class="btn" id="q-mail">Envoyer par e-mail ↗</a></div><p class="fin" style="margin-top:10px">Le message est préparé ici. Rien ne part tant que vous n’avez pas touché un des deux boutons.</p>')
  const q=k=>document.getElementById('q-'+k);q('kind').selectedIndex=choice<0?types.length-1:choice
  for(const k of ['city','activity','when','details'])q(k).value=brief[k]??(k==='when'?'0':'')
  const maj=()=>{choice=q('kind').selectedIndex;for(const k of ['city','activity','when','details'])brief[k]=q(k).value
   const msg='Bonjour Redha, je souhaite un devis pour '+types[choice]+'. '+[brief.activity,brief.city].filter(Boolean).join(' · ')+'\nDélai : '+times[+brief.when]+'.'+(liked>=0?'\nInspiration : '+SITES[liked][1]:'')+'\n'+brief.details
   document.getElementById('draft').textContent=msg;q('wa').href='https://wa.me/33613424327?text='+encodeURIComponent(msg);q('mail').href='mailto:contact.zahrdigital@gmail.com?subject=Projet%20ZAHR&body='+encodeURIComponent(msg)}
  corps.oninput=maj;maj()}
 fond.addEventListener('click',e=>{const b=e.target.closest('[data-agit],[data-contact]');if(!b)return;const a=b.dataset.agit||'devis';if(a==='remove'){liked=-1;quote()}else act(a)})

 // --- points à ouvrir dans les pièces (repère Blender : x, y, hauteur) ; r = rayon visé, d = distance maximale ---
 const POINTS={galerie:[],bureau:[],observatoire:[],jardin:[],warehouse:[]}
 {let n=0;for(const side of[-1,1])for(let l=0;l<3;l++)for(let c=0;c<4;c++){const s=SITES[n];POINTS.galerie.push({p:[side*(2+c*.95),-8.97,3.55-l*1.14],r:.5,d:9,t:s[1],s:s[2],a:'site'+n,v:'Ouvrir le site'});n++}}
 // Écrans posés dans les pièces : [zone, centre, direction regardée (x, y), largeur, hauteur, titre, sous-titre, action, sur pied]
 const ECRANS=[
  ['observatoire',[2.7,4.75,1.42],[0,-1],1.5,.86,'Un robot en action','Veille · Rappels · Devis · Avis Google','vit:veille',true],
  ['bureau',[5.94,-3,1.22],[-1,0],1.7,.5,'ZAHR Pilote','Essayer la démonstration','demo:/pilote.html',false],
  ['jardin',[0,-13.6,1.45],[0,1],1.5,.86,'Composer mon devis','Trois questions, trente secondes','devis',true],
  ['warehouse',[-4.2,-13.55,1.42],[0,1],1.4,.8,'Les formules','Essentiel · Signature · Prestige','compare',true]]
 const POL="'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif",P2D=new Path2D('M128.0 120.0L103.73 82.87A29 29 0 1 1 152.27 82.87Z M136.0 128.0L173.13 103.73A29 29 0 1 1 173.13 152.27Z M128.0 136.0L152.27 173.13A29 29 0 1 1 103.73 173.13Z M120.0 128.0L82.87 152.27A29 29 0 1 1 82.87 103.73Z')
 function image(w,h,t,s){const W=1024,H=Math.round(W*h/w),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
  const f=g.createLinearGradient(0,0,0,H);f.addColorStop(0,'#17110c');f.addColorStop(1,'#090705');g.fillStyle=f;g.fillRect(0,0,W,H)
  g.strokeStyle='#d9b27a';g.lineWidth=5;g.strokeRect(14,14,W-28,H-28)
  const bas=H<420,k=bas?.42:.78;g.save();g.translate(bas?70:W/2-128*k,bas?H/2-128*k:H*.2-128*k+30);g.scale(k,k);g.fillStyle='#e4d1ab';g.fill(P2D);g.restore()
  g.fillStyle='#f3e7d3';g.textAlign=bas?'left':'center';g.textBaseline='middle';const x=bas?200:W/2
  let px=bas?74:82;do{g.font='600 '+px+'px '+POL;px-=3}while(g.measureText(t.toUpperCase()).width>W-(bas?260:110)&&px>30);g.fillText(t.toUpperCase(),x,bas?H*.36:H*.52)
  g.fillStyle='#d9b27a';px=bas?44:42;do{g.font='400 '+px+'px '+POL;px-=2}while(g.measureText(s).width>W-(bas?260:110)&&px>22);g.fillText(s,x,bas?H*.68:H*.69)
  if(!bas){g.font='600 34px '+POL;const l=tactile?'Toucher pour ouvrir':'E  ·  Ouvrir',lw=g.measureText(l).width+60;g.fillStyle='#d9b27a';g.beginPath();g.roundRect(W/2-lw/2,H*.8,lw,58,29);g.fill();g.fillStyle='#14100c';g.fillText(l,W/2,H*.8+31)}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return tx}
 const halos=[]
 function ecran(R,[,p,dir,w,h,t,s,a,pied]){const g=new T.Group,noir=new T.MeshBasicMaterial({color:0x0b0907}),or=new T.MeshBasicMaterial({color:0xd9b27a,transparent:true,opacity:.9})
  const face=()=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:image(w,h,t,s),toneMapped:false}))
  const dos=new T.Mesh(new T.BoxGeometry(w+.07,h+.07,.05),noir);g.add(dos);const lis=new T.Mesh(new T.BoxGeometry(w+.1,h+.1,.03),or);g.add(lis);halos.push(or)
  const f=face();f.position.z=.027;g.add(f)
  if(pied){const b=face();b.position.z=-.027;b.rotation.y=Math.PI;g.add(b);const base=p[2]-h/2
   const m=new T.Mesh(new T.BoxGeometry(.12,base,.06),noir);m.position.y=-h/2-base/2;g.add(m);const s2=new T.Mesh(new T.BoxGeometry(.7,.03,.36),noir);s2.position.y=-h/2-base+.015;g.add(s2)
   const c=[p[0]-Math.abs(dir[1])*w/2-.05-Math.abs(dir[0])*.1,p[0]+Math.abs(dir[1])*w/2+.05+Math.abs(dir[0])*.1,p[1]-Math.abs(dir[0])*w/2-.05-Math.abs(dir[1])*.1,p[1]+Math.abs(dir[0])*w/2+.05+Math.abs(dir[1])*.1];R.solids.push(c)}
  g.position.set(p[0],p[2],-p[1]);g.rotation.y=Math.atan2(dir[0],-dir[1]);R.g.add(g)
  ;(POINTS[R.nom]||(POINTS[R.nom]=[])).push({p,r:Math.max(w,h)*.55,d:6.5,t,s,a,v:'Ouvrir'})}
 function init(R){if(!R||R.v1||!R.cfg)return;R.v1=true;for(const e of ECRANS)if(e[0]===R.nom)try{ecran(R,e)}catch(x){console.warn('v1 écran',x)}}
 for(const k in ROOMS)if(ROOMS[k].pret)init(ROOMS[k])

 // --- viser : le point le plus proche de l'axe du regard (ou du doigt, de la souris) ---
 const ray=new T.Raycaster,v2=new T.Vector2,pt=new T.Vector3,tmp=new T.Vector3
 function chercher(nx,ny){const L=POINTS[zone];if(!L||!L.length)return null;v2.set(nx,ny);ray.setFromCamera(v2,cam);const o=ray.ray.origin,dir=ray.ray.direction;let best=null,bd=1e9
  for(const q of L){pt.set(q.p[0],q.p[2],-q.p[1]);tmp.copy(pt).sub(o);const le=tmp.dot(dir);if(le<.4||le>q.d)continue;const ec=Math.sqrt(Math.max(0,tmp.lengthSq()-le*le));if(ec<q.r&&ec<bd){bd=ec;best=q}}return best}
 const libre=()=>!ouvert&&window.ready&&!(typeof cine!=='undefined'&&cine)&&!document.body.classList.contains('film')
 setInterval(()=>{const t=performance.now()*.004;for(const m of halos)m.opacity=.6+.35*Math.sin(t)
  const c=libre()?chercher(0,0):null;if(c!==cible){cible=c;if(c)viser.innerHTML='<kbd>'+(tactile?'↗':'E')+'</kbd><span>'+c.v+' · <b>'+c.t+'</b></span>'+(c.s?'<small>'+c.s+'</small>':'');viser.classList.toggle('on',!!c)}},110)
 viser.onclick=()=>{if(cible)act(cible.a)}
 addEventListener('keydown',e=>{if(ouvert){if(e.key==='Escape')fermer();e.stopPropagation();return}
  if(e.key.toLowerCase()==='e'&&!e.repeat&&libre()){if(cible){e.stopPropagation();act(cible.a)}else $('decouvrir').click()}},true)
 // clic ou toucher bref sur un tableau ou un écran
 const el=r.domElement;let app=null
 el.addEventListener('pointerdown',e=>{app=[e.clientX,e.clientY,performance.now()]})
 el.addEventListener('pointerup',e=>{if(!app||!libre())return;const [x,y,t]=app;app=null;if(Math.hypot(e.clientX-x,e.clientY-y)>9||performance.now()-t>450)return
  const c=document.pointerLockElement===el?cible:chercher(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);if(c)act(c.a)})
 // retenir l'endroit où l'on s'arrête : un retour sur la page reprend au même point
 const retenir=()=>{try{if(window.ready&&zone)sessionStorage.setItem('zahr-ici',zone+','+pos.x.toFixed(2)+','+(-pos.z).toFixed(2)+','+yaw.toFixed(3))}catch(e){}}
 addEventListener('pagehide',retenir);document.addEventListener('visibilitychange',()=>{if(document.hidden)retenir()})
 return {act,init,fermer,sheet,POINTS,get ouvert(){return ouvert}}
})()
