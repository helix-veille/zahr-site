/* Une forme (des lettres, une silhouette) taillée dans la matière du sac : cuir en relief éclairé, ou poil dessiné brin par brin. */
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;varying vec2 v;uniform sampler2D m,f,im;uniform vec2 r,l;uniform vec3 c;uniform float k,u,e;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float no(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h1(i),h1(i+vec2(1,0)),g.x),mix(h1(i+vec2(0,1)),h1(i+1.),g.x),g.y);}
float fb(vec2 p){return no(p)*.5+no(p*2.1+3.)*.27+no(p*4.3+7.)*.15+no(p*8.7)*.08;}
float vo(vec2 p){vec2 i=floor(p),g=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),d=o+h2(i+o)*.8+.1-g;float q=dot(d,d);if(q<a){b=a;a=q;}else if(q<b)b=q;}return sqrt(b)-sqrt(a);}
float doux(vec2 p){return no(p)*.7+no(p*2.3+3.)*.3-.5;}
float mat(vec2 p){
 if(k<.5)return doux(p*1.7)*.11+vo(p*52.)*.0045;
 if(k<1.5)return smoothstep(0.,.42,vo(p*40.))*.016+doux(p*1.7)*.13;
 if(k<2.5){vec2 q=vec2(p.x+p.y,p.x-p.y)*3.1;vec2 g=sin(fract(q)*3.14159);return pow(g.x*g.y,.5)*.085+vo(p*40.)*.012;}
 if(k<3.5)return (fb(p*34.)-.5)*.022+doux(p*2.)*.13;
 if(k<4.5){vec2 q=vec2(p.x+p.y,p.x-p.y)*4.6;vec2 i=floor(q),g=fract(q)-.5;if(mod(i.x+i.y,2.)>.5)g=g.yx;return sqrt(max(0.,1.-g.y*g.y*3.7))*.19*(.55+.45*cos(g.x*3.1))+(fb(vec2(g.x*3.,g.y*26.)+i*3.)-.5)*.018;}
 if(k<5.5){vec2 q=p*vec2(5.4,7.6);q.x+=.5*mod(floor(q.y),2.);return smoothstep(0.,.22,vo(q))*.14+doux(p*3.)*.05;}
 if(k<6.5){float x=p.x*9.+.10*sin(p.y*5.);return pow(abs(sin(x*3.14159)),.7)*.20;}
 return sin(p.x*190.)*sin(p.y*190.)*.006+(fb(p*2.)-.5)*(k>7.5?.12:.26);}
float H(vec2 q){vec2 t=q/r;return smoothstep(.30,1.,texture2D(f,t).r)*e+mat(q/u);}
void main(){vec2 q=v*r;float a=smoothstep(.22,.55,texture2D(m,v).r);vec2 so=vec2(-.022,.030)*u;float s=texture2D(f,(q+so)/r).r*.42;if(a+s<.004)discard;
 float d=u*.0035+.6;float h=H(q);vec3 n=normalize(vec3(H(q-vec2(d,0))-H(q+vec2(d,0)),H(q-vec2(0,d))-H(q+vec2(0,d)),2.*d/u*1.15));
 vec3 L=normalize(vec3(l.x*.9-.35,l.y*.7+.55,.85));float di=max(dot(n,L),0.),b0=L.z;float br=k>2.5&&k<3.5||k>6.5?.05:k>4.5&&k<5.5?.95:k<.5?.55:.38;float sp=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),k>4.5&&k<5.5?46.:26.);
 vec3 b=k>7.5?texture2D(im,abs(fract(q/u*.19)*2.-1.)).rgb:c;float o=di/b0;vec3 x=b*(.42+.62*o)+vec3(1.,.95,.88)*sp*br*.75;if(k>1.5&&k<2.5){vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y)/u*3.1)-.5);float z=.5-max(g.x,g.y);x*=1.-.45*smoothstep(.022,.0,z);}
 float al=a+(1.-a)*s;gl_FragColor=vec4(mix(vec3(.05,.015,.01),x,a/max(al,.001))*al,al);}`;
const N={lisse:0,graine:1,losange:2,suede:3,tresse:4,croco:5,plisse:6,tissu:7,photo:8};
let cv,g,P,U={},mort=false;
function gl(){if(g||mort)return g;cv=document.createElement('canvas');g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!g){mort=true;return null}
 P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));g.attachShader(P,o)}g.linkProgram(P);g.useProgram(P);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'p');g.vertexAttribPointer(g.getAttribLocation(P,'p'),2,g.FLOAT,false,0,0);for(const n of['m','f','im','r','l','c','k','u','e'])U[n]=g.getUniformLocation(P,n);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);return g}
function tx(i,src){g.activeTexture(g.TEXTURE0+i);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);return t}
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
/* flou sans filtre : réductions puis agrandissements successifs */
function flou(src,px){const n=Math.max(1,Math.round(Math.log2(px)));let a=src;const w=src.width,h=src.height;for(let i=1;i<=n;i++){const b=toile(w/2**i,h/2**i);b.getContext('2d').drawImage(a,0,0,b.width,b.height);a=b}for(let i=n-1;i>=1;i--){const b=toile(w/2**i,h/2**i);b.getContext('2d').drawImage(a,0,0,b.width,b.height);a=b}return a}

export const chauffer=()=>gl();
/* dessin(ctx) peint la forme en blanc sur noir ; u = taille d'un motif de référence, en pixels */
export function tailler(out,{w,h,u,matiere,couleur,dessin,image,relief=.34}){
 const M=toile(w,h),x=M.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,M.width,M.height);x.fillStyle='#fff';dessin(x);
 out.width=M.width;out.height=M.height;const o=out.getContext('2d');
 if(matiere==='poil')return poil(o,M,x,{u,image,couleur});
 if(!gl()){o.drawImage(M,0,0);o.globalCompositeOperation='multiply';o.fillStyle=couleur;o.fillRect(0,0,w,h);return{lum(){},fin(){}}}
 const F=flou(M,u*.05),hx=[1,3,5].map(i=>parseInt(couleur.slice(i,i+2),16)/255);let T=[tx(0,M),tx(1,F),tx(2,image||M)],pl='';
 const lum=(lx,ly)=>{const q=lx.toFixed(2)+ly.toFixed(2);if(!T||q===pl)return;pl=q;if(cv.width!==M.width||cv.height!==M.height){cv.width=M.width;cv.height=M.height}g.viewport(0,0,M.width,M.height);T.forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.uniform1i(U.m,0);g.uniform1i(U.f,1);g.uniform1i(U.im,2);g.uniform2f(U.r,M.width,M.height);g.uniform2f(U.l,lx,ly);g.uniform3f(U.c,...hx);g.uniform1f(U.k,N[matiere]??0);g.uniform1f(U.u,u);g.uniform1f(U.e,relief);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);o.clearRect(0,0,M.width,M.height);o.drawImage(cv,0,0)};
 lum(0,0);return{lum,fin(){T?.forEach(t=>g.deleteTexture(t));T=null}}}

/* le poil : chaque brin prend sa couleur sur la photo du sac, pousse, et dépasse du bord */
function poil(o,M,x,{u,image,z=[0,0,1,1]}){
 const w=M.width,h=M.height,D=x.getImageData(0,0,w,h).data,s=toile(256,Math.max(8,256*image.height/image.width)),sx=s.getContext('2d');sx.drawImage(image,0,0,s.width,s.height);const C=sx.getImageData(0,0,s.width,s.height).data;
 const R=[];let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pas=Math.max(1.5,Math.sqrt(w*h/170000));
 for(let y=0;y<h;y+=pas)for(let q=0;q<w;q+=pas){const a=q+rnd()*pas,b=y+rnd()*pas,i=((b|0)*w+(a|0))*4;if(D[i]>120)R.push([a,b])}
 /* du bas vers le haut : le poil du dessus recouvre la racine du dessous */
 R.reverse();const tile=u*2.2;o.lineCap='round';let n=0,arret=false;const lot=Math.ceil(R.length/26);
 o.shadowColor='rgba(20,6,3,.30)';
 const mir=t=>{t=((t%2)+2)%2;return t>1?2-t:t};
 const f=()=>{if(arret)return;for(const m=Math.min(R.length,n+lot);n<m;n++){const[a,b]=R[n],i=(Math.floor(mir(b/tile*(image.width/image.height))*(s.height-1))*s.width+Math.floor(mir(a/tile)*(s.width-1)))*4,v=.72+rnd()*.5,L=u*(.055+rnd()*.075),t=1.45+Math.sin(a/u*2.3+b/u*1.1)*.5+(rnd()-.5)*.55,ex=a+Math.cos(t)*L,ey=b+Math.sin(t)*L,ct=t+(rnd()-.5)*.7;
  o.strokeStyle=`rgb(${Math.min(255,C[i]*v+6)|0},${Math.min(255,C[i+1]*v+4)|0},${Math.min(255,C[i+2]*v+3)|0})`;o.lineWidth=pas*(.42+rnd()*.5);o.beginPath();o.moveTo(a,b);o.quadraticCurveTo(a+Math.cos(ct)*L*.5,b+Math.sin(ct)*L*.5,ex,ey);o.stroke()}
  if(n<R.length)requestAnimationFrame(f)};f();return{lum(){},fin(){arret=true}}}
