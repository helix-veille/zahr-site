/* Une indication par scène : quoi faire, avec quel geste. Elle s'efface dès que c'est fait et revient si l'on reste immobile. */
const $=s=>document.querySelector(s),doigt=matchMedia('(pointer:coarse)').matches,haut=()=>innerHeight;
const S={bas:'<svg viewBox="0 0 24 24"><path d="M12 3v17M5 13l7 7 7-7"/></svg>',tour:'<svg viewBox="0 0 24 24"><path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/></svg>',clic:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><circle class="onde" cx="12" cy="12" r="4"/></svg>'};
const a=document.createElement('p');a.className='aide';a.setAttribute('aria-hidden','true');a.innerHTML='<i></i><span></span>';document.body.append(a);
const fait={};let dernier=performance.now(),montre='';
const touche=doigt?'Touchez':'Cliquez sur';
const dire=(cle,geste,texte,bas,x=50)=>({cle,geste,texte,bas,x});
const depuis=e=>Math.max(16,haut()-e.getBoundingClientRect().top+12);
const pos=e=>-e.getBoundingClientRect().top/haut();
function choisir(){
 if(document.documentElement.classList.contains('fiche'))return null;
 const immobile=performance.now()-dernier,etroit=innerWidth/haut()<.95||innerWidth<=760,top=$('#top'),p=pos(top),fin=top.offsetHeight/haut()-1;
 if(p<.25)return dire('film','bas','Faites défiler vers le bas',etroit?14:26);
 if(p<fin-.9)return immobile>2600?dire('film2','bas','Continuez vers le bas',14):null;
 const pc=$('#pieces').getBoundingClientRect();if(!fait.piece&&pc.top<haut()*.3&&pc.bottom>haut()*.75)return immobile>900?dire('piece','clic',touche+' une pièce pour ouvrir sa fiche',26,etroit?50:32):null;
 const m=$('#milo'),q=pos(m);if(Math.abs(q)<.4){const b=etroit?depuis($('.mctl')):26,x=etroit?50:61;return fait.tourne?(immobile>3500?dire('milo2','bas','Continuez vers le bas',b,x):null):dire('milo','tour',doigt?'Faites tourner le sac avec le doigt':'Faites tourner le sac avec la souris',b,x)}
 const d=$('#defile'),r=pos(d),df=d.offsetHeight/haut()-1;if(r>-.15&&r<df+.1){const b=depuis($('.b2'));if(r<.4&&!fait.defile)return dire('defile','bas','Descendez pour faire passer les sacs',b);if(r>=.3)fait.defile=true;return immobile>900&&!fait.fiche?dire('ouvrir','clic',touche+' le sac pour le voir en détail',b):null}
 const t=$('#tous'),u=pos(t),tf=t.offsetHeight/haut()-1;if(u>-.1&&u<tf+.1){if(u<.75)return dire('tous','bas',etroit?'Descendez pour entrer dedans':'Descendez pour entrer au milieu des sacs',26);return immobile>900&&!fait.fiche2?dire('tous2','clic',touche+' un sac pour le voir en détail',26):null}
 return null}
const G={bas:'g-bas',tour:'g-tour',clic:'g-clic'};
function maj(){const c=choisir(),k=c?c.cle:'';if(c){a.style.bottom=c.bas+'px';a.style.left=c.x+'%'}if(k===montre)return;montre=k;a.classList.toggle('on',!!c);if(!c)return;a.className='aide on '+G[c.geste];a.firstChild.innerHTML=S[c.geste];a.lastChild.textContent=c.texte}
addEventListener('scroll',()=>{dernier=performance.now()},{passive:true});
$('#mcv')?.addEventListener('pointermove',e=>{if(e.buttons)fait.tourne=true});$('#mcv')?.addEventListener('keydown',()=>fait.tourne=true);
$('#pieces').addEventListener('click',()=>fait.piece=true);
/* ouvrir une fiche une fois suffit : on a compris */
const dl=$('#fiche');new MutationObserver(()=>{if(dl.open){fait.fiche=fait.fiche2=true;const f=$('.fsc'),h=$('.faide');h.classList.remove('vue');f.onscroll=()=>{if(f.scrollTop>haut()*.15)h.classList.add('vue');else h.classList.remove('vue')}}}).observe(dl,{attributes:true,attributeFilter:['open']});
$('.faide').innerHTML='<i>'+S.bas+'</i><span>Descendez pour voir ses photos</span>';
setInterval(maj,160);maj();
