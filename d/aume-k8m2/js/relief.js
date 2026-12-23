export const vs=`uniform sampler2D z;uniform float d;varying vec2 u;varying float q;void main(){u=uv;q=texture2D(z,uv).r;vec3 p=position;p.z+=(q-.6)*d;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
export const fs=`precision highp float;uniform sampler2D m,z;uniform vec3 bg;uniform vec2 l;uniform float o,f,ro;varying vec2 u;varying float q;void main(){vec4 c=texture2D(m,u);float a=c.a*o;if(a<.004)discard;vec3 k=c.rgb;float e=1./150.;
vec2 g=vec2(texture2D(z,u-vec2(e,0.)).r-texture2D(z,u+vec2(e,0.)).r,texture2D(z,u-vec2(0.,e)).r-texture2D(z,u+vec2(0.,e)).r)*3.4;vec3 n=normalize(vec3(g,1.));
float lm=dot(k,vec3(.3,.6,.1));float sh=dot(n,normalize(vec3(l,1.05)))-dot(vec3(0.,0.,1.),normalize(vec3(l,1.05)));k*=1.+sh*.85*ro;
float sp=pow(max(dot(n,normalize(vec3(l*1.25,1.5))),0.),36.);k+=vec3(1.,.95,.88)*sp*.055*(.4+lm)*ro;
k+=bg*pow(1.-n.z,1.4)*.30*ro;k=mix(k,k*bg*.55+bg*.26,f);gl_FragColor=vec4(k,a);}`;
