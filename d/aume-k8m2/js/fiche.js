/* La fiche, façon magazine : le nom et la silhouette sont taillés dans la matière du sac, et tout déborde du cadre. */
import{tailler,chauffer}from'./matiere.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const TOUT=JSON.parse($('#sacs').textContent),dl=$('#fiche'),sc=$('.fsc',dl),zoom=$('.fz',dl),lettres=$('.flet',dl),sil=$('.fsil',dl),col=$('.fcol',dl);
/* la zone de poil sur la photo rapprochée */
const POIL={dakota:[.06,.40,.90,.36],dixie:[.16,.42,.56,.42],laura:[.30,.34,.66,.56]};
export const preparer=()=>chauffer();
let b=null,ph=[],zi=-1,jeton=0,formes=[],run=false,raf=0,mx=0,my=0,lx=0,ly=0,cle='',par=[];
const clarte=h=>{const[r,g,l]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*l},ct=(a,c)=>{const[x,y]=[clarte(a),clarte(c)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=s}),put=(q,t)=>{const e=$(q,dl);e.textContent=t;e.hidden=!t};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};

/* ----- tailler le nom et la silhouette ----- */
async function formesDe(J){const W=sc.clientWidth,H=sc.clientHeight,tall=W/H<.95,k=Math.min(devicePixelRatio||1,1.5);cle=W+'x'+(tall?0:H);
 const besoin=b.mt==='poil'||b.mt==='photo',[sac,det]=await Promise.all([img('assets/vues/'+b.src+'.webp'),besoin?img('assets/photos/'+b.ph[1][0]+'.webp'):null,document.fonts.load('400 100px "Bodoni Moda"','AÉ')]);if(J!==jeton)return;
 let image=det;if(b.mt==='poil'){const z=POIL[b.id];image=document.createElement('canvas');image.width=det.width*z[2];image.height=det.height*z[3];image.getContext('2d').drawImage(det,-det.width*z[0],-det.height*z[1])}
 else if(b.mt==='photo'){image=document.createElement('canvas');image.width=image.height=1024;const q=det.width*.6;image.getContext('2d').drawImage(det,det.width*.2,det.height*.2,q,q,0,0,1024,1024)}
 formes.forEach(f=>f.fin());formes=[];
 const m=document.createElement('canvas').getContext('2d');m.font='400 100px "Bodoni Moda"';const mw=m.measureText(b.g),fs=Math.min(W*(tall?.93:.94)/mw.width*100,H*(tall?.24:/[ÉÈÎ]/.test(b.g)?.52:.62)),acc=/[ÉÈÎ]/.test(b.g),hh=fs*(acc?1.22:1.02),base=fs*(acc?.98:.80);
 lettres.style.width=W+'px';lettres.style.height=hh+'px';dl.style.setProperty('--cap',(acc&&!tall?Math.min(base-fs*.71,H*.045):base-fs*.71)+'px');
 formes.push(tailler(lettres,{w:W*k,h:hh*k,u:fs*k*(b.mt==='poil'?.9:.62),matiere:b.mt,couleur:b.c[1],image,relief:.26,dessin:x=>{x.font=`400 ${fs*k}px "Bodoni Moda"`;x.textAlign='center';x.fillText(b.g,W*k/2,base*k);x.strokeStyle='#fff';x.lineWidth=Math.max(1.2*k,fs*k*(b.mt==='poil'?.008:.0055));x.strokeText(b.g,W*k/2,base*k)}}));
 /* la silhouette sort de la page : plus grande qu'elle */
 const sw=tall?W*1.25:Math.min(W*.66,H*1.12*b.ar),sh=sw/b.ar,p=sw*.05;sil.style.width=sw+p*2+'px';sil.style.height=sh+p*2+'px';dl.style.setProperty('--sh',sh+'px');
 formes.push(tailler(sil,{w:(sw+p*2)*k,h:(sh+p*2)*k,u:sw*k*(b.mt==='poil'?.34:.24),matiere:b.mt,couleur:b.c[1],image,relief:.42,dessin:x=>{const c=document.createElement('canvas');c.width=sac.width;c.height=sac.height;const y=c.getContext('2d');y.drawImage(sac,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(c,p*k,p*k,sw*k,sh*k)}}));
 dl.classList.add('taille')}

function remplir(id){const J=++jeton;b=TOUT.find(x=>x.id===id);const n=TOUT[(TOUT.indexOf(b)+1)%TOUT.length],v=(k,x)=>dl.style.setProperty(k,x);
 v('--bg',b.c[0]);v('--nom',b.c[1]);v('--ink',b.c[2]);const enc=[b.c[0],b.c[2],'#1d0c0a','#fff6ec'].find(c=>ct(c,b.c[1])>=5)||(clarte(b.c[1])>.2?'#1d0c0a':'#fff6ec');v('--enc',enc);v('--nb',n.c[0]);v('--nn',n.c[1]);v('--ni',n.c[2]);
 dl.setAttribute('aria-label',b.nom);dl.classList.remove('taille');dl.classList.toggle('petit',b.r!==undefined);
 put('.tn',b.nom);const p=$('.tp',dl);p.textContent='';if(b.old)p.append(el('s','',b.old),' ');p.append(b.prix);
 const s=$('.fsac',dl);s.src='assets/vues/'+b.src+'.webp';s.alt=b.nom;v('--ar',b.ar);
 put('.facc',b.acc.replace(/([.?]) (?=[A-ZÀ-Ý])/g,'$1\n'));put('.fd',b.desc);
 for(const a of $$('.fach',dl)){a.href=b.url;a.textContent=b.r===undefined?'Acheter sur TikTok':'Voir leur boutique TikTok'}
 const vd=$('.fv',dl);vd.hidden=!b.vid;if(b.vid)vd.href='https://www.tiktok.com/@aume.fr/video/'+b.vid;$('.fdef',dl).hidden=!!b.r;$('.fmain',dl).hidden=b.id!=='1729935951039600828';
 /* les faits, en grand */
 const f=$('.ffaits',dl);f.textContent='';for(const t of[b.mat,b.fab,b.sku>1?`${b.sku} déclinaisons`:'',b.note?`Noté ${b.note} sur 5`:'',b.vendus>=10?`Déjà ${b.vendus} vendus`:''])if(t)f.append(el('li','',t));
 /* les photos : la vue d'ensemble ferme la marche */
 ph=b.ph.map((x,i)=>i).slice(1).concat(0);col.textContent='';ph.forEach((i,j)=>{const[fi,t,d]=b.ph[i],e=el('figure','f'+j%4),bt=el('button'),im=new Image,c=el('figcaption');im.alt=`${b.nom}${t?', '+t.toLowerCase():''}`;im.decoding='async';im.loading='lazy';im.src='assets/photos/'+fi+'.webp';bt.type='button';bt.setAttribute('aria-label',`Agrandir la photo ${j+1} : ${b.nom}`);bt.append(im);bt.addEventListener('click',()=>agrandir(j));if(t)c.append(el('b','',t));if(d)c.append(el('span','',d));e.append(bt,c);col.append(e);oeil.observe(e)});
 $('.fsuiv b',dl).textContent=n.nom;$('.fsuiv',dl).dataset.i=n.id;$('.fsuiv img',dl).src='assets/vues/'+n.src+'.webp';
 for(const e of $$('[data-o]',dl)){e.classList.remove('vu');oeil.unobserve(e);oeil.observe(e)}
 sc.scrollTop=0;par=$$('[data-p]',dl);formesDe(J).catch(e=>console.error(e))}
const oeil=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vu');oeil.unobserve(e.target)}}),{root:sc,threshold:.12});

export function ouvrir(id,r){if(!TOUT.some(x=>x.id===id))return;dl.showModal();root.classList.add('fiche');remplir(id);$('.fx',dl).focus({preventScroll:true});
 if(r&&!calm){const c=v=>Math.max(0,v).toFixed(0)+'px';dl.animate([{clipPath:`inset(${c(r.top)} ${c(innerWidth-r.left-r.width)} ${c(innerHeight-r.top-r.height)} ${c(r.left)})`},{clipPath:'inset(0px 0px 0px 0px)'}],{duration:800,easing:'cubic-bezier(.7,0,.1,1)'})}
 if(!run){run=true;raf=requestAnimationFrame(image)}}
function fermer(){if(!dl.open)return;const f=()=>dl.close();if(calm)return f();dl.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:460,easing:'cubic-bezier(.7,0,.2,1)'}).onfinish=f}
dl.addEventListener('close',()=>{run=false;cancelAnimationFrame(raf);root.classList.remove('fiche');zoom.hidden=true;zi=-1;jeton++;formes.forEach(f=>f.fin());formes=[]});
dl.addEventListener('cancel',e=>{e.preventDefault();zi>=0?agrandir(-1):fermer()});
$('.fx',dl).addEventListener('click',fermer);
$('.fsuiv',dl).addEventListener('click',e=>{const i=e.currentTarget.dataset.i,n=TOUT.find(x=>x.id===i);if(calm)return remplir(i);const v=$('.fvolet',dl);v.style.background=n.c[0];v.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:560,easing:'cubic-bezier(.7,0,.1,1)',fill:'forwards'}).onfinish=()=>{remplir(i);$('.fx',dl).focus({preventScroll:true});v.animate([{transform:'none',opacity:1},{transform:'none',opacity:0}],{duration:420,delay:120,fill:'both'}).onfinish=()=>v.getAnimations().forEach(a=>a.cancel())}});
$('.fdef',dl).addEventListener('click',()=>{const i=b.id;dl.close();dispatchEvent(new CustomEvent('fiche:defile',{detail:i}))});
$('.fmain',dl).addEventListener('click',()=>{dl.close();$('#milo').scrollIntoView({behavior:'instant'})});

/* une photo en plein écran */
function agrandir(j){const av=zi;zi=j;zoom.hidden=j<0;if(j<0){$('button',col.children[av])?.focus({preventScroll:true});return}const[f,t,d]=b.ph[ph[j]],im=$('img',zoom);im.src='assets/photos/'+f+'.webp';im.alt=b.nom+(t?', '+t.toLowerCase():'');$('p',zoom).textContent=[t,d].filter(Boolean).join('. ').replace('..','.');$('.zx',zoom).focus({preventScroll:true})}
const pas=d=>agrandir((zi+d+ph.length)%ph.length);
$('.zx',zoom).addEventListener('click',()=>agrandir(-1));$('.zp',zoom).addEventListener('click',()=>pas(-1));$('.zn',zoom).addEventListener('click',()=>pas(1));zoom.addEventListener('click',e=>{if(e.target===zoom||e.target.tagName==='IMG')agrandir(-1)});
dl.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d&&zi>=0){e.preventDefault();e.stopPropagation();pas(d)}});
dl.addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2});
let rt=0;addEventListener('resize',()=>{if(!dl.open)return;clearTimeout(rt);rt=setTimeout(()=>{const W=sc.clientWidth,H=sc.clientHeight;if(cle!==W+'x'+(W/H<.95?0:H))formesDe(++jeton).catch(()=>{})},180)});

/* la lumière glisse sur la matière ; la silhouette avance à sa propre vitesse */
function image(){if(!run)return;raf=requestAnimationFrame(image);if(calm)return;const y=sc.scrollTop,H=sc.clientHeight;lx+=(mx-lx)*.07;ly+=(my-ly)*.07;
 const f=y<H*.8?0:y<H*2.4?1:-1;formes[f]?.lum(clamp(lx+(f?Math.sin(y/H*2)*.5:0),-1.4,1.4),ly);
 for(const e of par){const r=e.parentNode.getBoundingClientRect();if(r.bottom<-H*.3||r.top>H*1.3)continue;e.style.translate=`0 ${((r.top+r.height/2-H/2)*+e.dataset.p).toFixed(1)}px`}}
