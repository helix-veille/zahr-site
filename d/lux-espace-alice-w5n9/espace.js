const $=i=>document.getElementById(i),K='lux-alice-demo-2',C=o=>JSON.parse(JSON.stringify(o)),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const U=f=>f.startsWith('data:')?f:`img/${f}.webp`;
const shrink=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.8))};i.onerror=no;i.src=URL.createObjectURL(f)});
const CAT={planches:'Planches',plats:'Plats',desserts:'Desserts'};
const EX={n:'Magret de canard au miel',p:27,d:'Magret rosé, sauce au miel, purée de patate douce et figues rôties.'};
let S={pub:C(BASE),dr:C(BASE),h:[]};try{const x=JSON.parse(localStorage.getItem(K));if(x&&x.pub&&x.dr)S=x}catch(e){}
let cat='plats',ed=null,foc=null,tt;
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
function diff(a,b){let n=0;for(const k in CAT){const A=new Map(a.menu[k].map(x=>[x.id,JSON.stringify(x)])),B=new Map(b.menu[k].map(x=>[x.id,JSON.stringify(x)]));B.forEach((v,i)=>{if(A.get(i)!==v)n++});A.forEach((v,i)=>{if(!B.has(i))n++})}if(a.msg!==b.msg)n++;return n}
const send=()=>$('site').contentWindow.postMessage({lux:S.dr,cat,name:foc},'*');
addEventListener('message',e=>{if(e.data==='lux-ready')send()});
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3600)}
function bar(){const n=diff(S.pub,S.dr);$('bar').hidden=!!ed;$('cnt').textContent=n?n+(n>1?' changements':' changement')+' à publier':'Le site est à jour';$('pub').disabled=$('undo').disabled=!n;$('vl').textContent=n?'Aperçu, pas encore publié':'Le site, comme vos clients le verraient'}
function upd(){save();bar();send()}
const go=h=>{$('scr').innerHTML=h;$('scr').scrollTop=0;bar()};
function list(){ed=null;
 go(`<h2>Que voulez-vous changer ?</h2><div class="tabs">${Object.entries(CAT).map(([k,v])=>`<button data-cat="${k}" aria-pressed="${k===cat}">${v}</button>`).join('')}</div>
 <button class="btn w" data-add>Ajouter ${cat==='planches'?'une planche':cat==='desserts'?'un dessert':'un plat'}</button><div>${S.dr.menu[cat].map(x=>`<div class="row${x.on?'':' off'}"><button class="o" data-ed="${x.id}">${x.img?`<img src="${U(x.img)}" alt="">`:'<span class="no"></span>'}<span><b>${E(x.n)}${x.id[0]==='n'?'<span class="new">Nouveau</span>':''}</b><small>${E(x.p)} € · ${x.ask?(x.sent?'Visuel en préparation':'Visuel à demander'):'Modifier'}</small></span></button><button class="sw" data-sw="${x.id}" aria-label="${E(x.n)} : ${x.on?'disponible, marquer épuisé':'épuisé, remettre à la carte'}">${x.on?'Disponible':'Épuisé'}</button></div>`).join('')}</div>
 <label>Annonce en haut du site<input id="msg" maxlength="80" placeholder="Ex. Fermé exceptionnellement ce mercredi" value="${E(S.dr.msg)}"></label><button class="btn s w" data-msg>Afficher l’annonce</button>
 ${S.h.length?`<h3>Versions précédentes</h3>${S.h.map((h,i)=>`<div class="hv"><div>Avant la publication de ${h.t}<small>${h.n} changement${h.n>1?'s':''}</small></div><button class="btn s" data-rv="${i}">Revenir</button></div>`).join('')}`:''}
 <p class="note">Démonstration. <button data-rs>Tout remettre à zéro</button></p>`)}
function keep(){if(!ed||!$('fn'))return;ed.n=$('fn').value.trim();ed.p=$('fp').value.trim();ed.d=$('fd').value.trim();if($('fa'))ed.ask=$('fa').checked}
const WA='33613424327',lien=x=>`https://wa.me/${WA}?text=`+encodeURIComponent(`Bonjour Redha, il me faut un visuel pour la carte du LUX.\n\nPlat : ${x.n}${x.p?`\nPrix : ${x.p} €`:''}${x.d?`\nDescription : ${x.d}`:''}${x.raw?'\n\nJe joins ma photo du plat juste après.':''}\n\nMerci !`);
const bw=(x,h)=>`<a class="btn w wa" data-wa="${x.id}" href="${E(lien(x))}" target="_blank" rel="noopener"${h?' hidden':''}>Envoyer la demande sur WhatsApp</a>`;
function form(){const nw=!S.dr.menu[cat].some(x=>x.id===ed.id);
 go(`<button class="back" data-back>Retour à la carte</button><h2>${nw?'Nouveau':'Modifier'}</h2>${nw&&cat==='plats'?'<div class="ex"><button data-ex>Remplir avec un exemple</button></div>':''}
 <label>Nom<input id="fn" value="${E(ed.n)}"></label><label>Prix en euros<input id="fp" inputmode="decimal" value="${E(ed.p)}"></label><label>Description<textarea id="fd">${E(ed.d)}</textarea></label>
 ${ed.img?`<div class="ph" style="background-image:url(${U(ed.img)})">${ed.ill?'<em>Illustration</em>':''}</div>`:''}
 ${ed.sent?'<p class="note">Visuel demandé à Redha. Le plat est déjà sur la carte, la photo s’ajoutera ensuite.</p>':`<label class="ck"><input type="checkbox" id="fa" ${ed.ask?'checked':''}> <span>${ed.img?'Demander un nouveau visuel à Redha':'Demander le visuel à Redha'}</span></label>${bw(ed,!ed.ask)}
 <label>Photo du plat, prise au téléphone (conseillé)<input type="file" id="ff" accept="image/*"></label>${ed.raw?`<div class="ph" style="background-image:url(${ed.raw})"><em>Votre photo, à joindre dans WhatsApp</em></div>`:''}`}
 <button class="btn w" data-ok>Voir sur le site</button>${nw?'':'<button class="btn s w" data-del>Retirer de la carte</button>'}
 ${ed.sent?'<div class="za"><b>Côté Redha</b><p class="mu">Dans la version finale, cette partie est dans son espace à lui.</p><label class="ck"><input type="checkbox" id="fi" checked> <span>Image créée par IA : afficher « Illustration »</span></label><label>Visuel terminé<input type="file" id="fv" accept="image/*"></label></div>':''}`)}
function msg(L){$('toast').hidden=true;go(`<h2>C’est publié</h2><p class="mu">Dernière étape : envoyez la demande de visuel à Redha.</p>${L.map(x=>`<div class="sms"><b>LUX : visuel à faire</b>${x.raw?`<img src="${x.raw}" alt="Photo envoyée par Alice">`:''}<p>${E(x.n)}, ${E(x.p)} €<br>${E(x.d)}</p><p>${x.raw?'Pensez à joindre votre photo dans WhatsApp.':'Pas de photo.'}</p></div>${bw(x)}`).join('')}<button class="btn s w" data-back>Retour à la carte</button><p class="note">WhatsApp s’ouvre avec le message prêt. Il part seulement quand vous appuyez sur Envoyer.</p>`)}
$('scr').addEventListener('change',async e=>{if(e.target.id==='fa'){keep();$('scr').querySelector('.wa').hidden=!ed.ask;return}const t=e.target,f=t.files&&t.files[0];if(!f||!ed)return;const me=ed;keep();let u;try{u=await shrink(f)}catch(_){return toast('Cette image ne s’ouvre pas. Essayez en JPG ou PNG.')}if(ed!==me)return;
 if(t.id==='ff'){ed.raw=u;ed.ask=true;form()}
 else if(t.id==='fv'){ed.ill=$('fi').checked;ed.img=u;ed.ask=ed.sent=false;ed.raw='';form();toast('Visuel ajouté. Touchez « Voir sur le site ».')}});
$('scr').addEventListener('click',e=>{const w=e.target.closest('.wa');if(w&&ed){keep();if(!ed.n){e.preventDefault();toast('Écrivez d’abord le nom du plat.');return $('fn').focus()}w.href=lien(ed);return}const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cat){cat=d.cat;foc=null;list();send()}
 else if('add' in d){ed={id:'n'+Date.now(),n:'',p:'',d:'',img:'',on:true,ask:true};form()}
 else if(d.ed){ed=C(S.dr.menu[cat].find(x=>x.id===d.ed));form()}
 else if(d.sw){const x=S.dr.menu[cat].find(x=>x.id===d.sw);x.on=!x.on;foc=x.on?x.n:null;list();upd()}
 else if('msg' in d){S.dr.msg=$('msg').value.trim();upd();toast(S.dr.msg?'Annonce ajoutée à l’aperçu':'Annonce retirée')}
 else if(d.rv){S.dr=C(S.h[d.rv].s);foc=null;list();upd();toast('Ancienne version remise dans l’aperçu. Publiez pour confirmer.')}
 else if('rs' in d){S={pub:C(BASE),dr:C(BASE),h:[]};foc=null;list();upd();toast('Démonstration remise à zéro')}
 else if('back' in d)list()
 else if('form' in d)form()
 else if('ex' in d){Object.assign(ed,EX);form()}
 else if('ok' in d){keep();const p=Number(String(ed.p).replace(',','.'));if(!ed.n){toast('Il manque le nom du plat.');return $('fn').focus()}if(!(p>0)){toast('Le prix doit être un nombre.');return $('fp').focus()}ed.p=p;
  const L=S.dr.menu[cat],i=L.findIndex(x=>x.id===ed.id);if(L.some(x=>x.n===ed.n&&x.id!==ed.id))return toast('Ce nom est déjà à la carte.');i<0?L.unshift(ed):L[i]=ed;foc=ed.on?ed.n:null;list();upd();toast('Aperçu mis à jour. Il reste à publier.')}
 else if('del' in d){S.dr.menu[cat]=S.dr.menu[cat].filter(x=>x.id!==ed.id);foc=null;list();upd();toast('Retiré de l’aperçu')}
});
$('pub').onclick=()=>{const n=diff(S.pub,S.dr),L=Object.values(S.dr.menu).flat().filter(x=>x.ask&&!x.sent);L.forEach(x=>x.sent=true);S.h.unshift({s:S.pub,n,t:new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})});S.h=S.h.slice(0,5);S.pub=C(S.dr);list();upd();L.length?msg(L):toast('Publié (démonstration). Le vrai site n’a pas changé.')};
$('undo').onclick=()=>{S.dr=C(S.pub);foc=null;list();upd();toast('Changements annulés')};
$('lf').onsubmit=e=>{e.preventDefault();$('log').hidden=true};
$('see').onclick=()=>$('view').classList.add('on');$('cl').onclick=()=>$('view').classList.remove('on');
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{$('fr').classList.toggle('tel',b.dataset.w==='tel');document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
list();
