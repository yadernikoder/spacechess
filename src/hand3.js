// A real hand in three dimensions, bent at its joints. Model: "Hand" by dagtholander on Sketchfab, CC BY 4.0. Bones and weights were added here.
import {GLOVES,PRINTS} from './looks'
import {lite,sharp} from './lite'
const UNIT=45,MID=[-.05,1.25,.3],DEEP=Math.PI/180
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],k)):a+(b-a)*k
// Small matrices: nine numbers for the turn, three for the way.
const turn=(axis,deg)=>{const [x,y,z]=axis,t=deg*DEEP,c=Math.cos(t),s=Math.sin(t),u=1-c;return [c+x*x*u,x*y*u-z*s,x*z*u+y*s,y*x*u+z*s,c+y*y*u,y*z*u-x*s,z*x*u-y*s,z*y*u+x*s,c+z*z*u]}
const times=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o}
const on=(m,v)=>[0,3,6].map(r=>m[r]*v[0]+m[r+1]*v[1]+m[r+2]*v[2])
// First by b, then by a.
const chain=(a,b)=>({m:times(a.m,b.m),t:add(on(a.m,b.t),a.t)})
const around=(p,m)=>({m,t:add(p,on(m,p),-1)}),move=(x,v)=>add(on(x.m,v),x.t)
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
let model=null,gl,program,state='idle'
const waiting=new Set(),fans=new Set(),prints={}
export const real=()=>state==='ready'
// Still on its way. Nobody sees the drawn one in the meantime.
export const coming=()=>state==='idle'||state==='busy'
export const whenReal=f=>{load();fans.add(f);if(real())f();else waiting.add(f);return ()=>{fans.delete(f);waiting.delete(f)}}
// A woven glove needs its picture first. Until then it is plain.
export const printed=skin=>!PRINTS[skin]||prints[skin]?.ready===true
function weave(skin){
 if(!PRINTS[skin])return null
 if(!prints[skin]){
  const p=prints[skin]={},i=new Image();i.onload=()=>{p.map=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,p.map);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0);p.ready=true;for(const f of fans)f()};i.src=PRINTS[skin]
 }
 return prints[skin].ready?prints[skin].map:null
}
// Every joint of a pose: 16 transforms, the first is the hand itself.
export function bones(p){
 const J=model?.joints;if(!J)return null
 const v={m:times(turn(X,p.r[0]),times(turn(Y,p.r[1]),turn(Z,p.r[2]))),t:[0,0,0]},whole=around(MID,v.m),out=[whole]
 J.forEach((l,i)=>{
  let up=whole;const thumb=i===4,c=thumb?p.t:p.f[i]
  for(let k=0;k<3;k++){
   const dir=unit(add(l[k+1],l[k],-1)),want=thumb?[.62,.42,-.66]:[0,0,-1],bend=unit(add(want,dir,-dot(want,dir))),axis=cross(dir,bend)
   const m=thumb&&!k?times(turn(X,c[0]),times(turn(Y,c[1]),turn(Z,c[2]))):thumb?turn(axis,c[2+k]):k?turn(axis,c[k]):times(turn(Z,c[3]),turn(axis,c[0]))
   up=chain(up,around(l[k],m));out.push(up)
  }
 })
 return out
}
const flat=v=>[(v[0]-MID[0])*UNIT,-(v[1]-MID[1])*UNIT-45]
// Where something is on the picture: 'index', 'thumb', 'pinch' or 'palm'.
export function spot(p,name,b=bones(p)){
 if(!b)return [0,-120]
 const tip=i=>flat(move(b[3+i*3],model.joints[i][3]))
 if(name==='pinch')return lerp(tip(0),tip(4),.5)
 return name==='index'?tip(0):name==='thumb'?tip(4):flat(move(b[0],[-.1,2.5,-.1]))
}
export const deep=(p,i)=>{const b=bones(p);return move(b[3+i*3],model.joints[i][3])}
export const blend3=(a,b,k)=>({r:lerp(a.r,b.r,k),f:lerp(a.f,b.f,k),t:lerp(a.t,b.t,k)})
const VS=`attribute vec3 p,n;attribute vec2 uv;attribute vec4 j,w;uniform vec4 b[48];uniform vec3 lo,hi;uniform vec4 fit;varying vec3 N,Q,O;varying vec2 U;varying float A;
void main(){vec3 q=mix(lo,hi,p);vec4 r=vec4(q,1.);vec3 P=vec3(0.),M=vec3(0.);
for(int k=0;k<4;k++){int i=int((k==0?j.x:k==1?j.y:k==2?j.z:j.w)+.5)*3;float s=k==0?w.x:k==1?w.y:k==2?w.z:w.w;P+=s*vec3(dot(b[i],r),dot(b[i+1],r),dot(b[i+2],r));M+=s*vec3(dot(b[i].xyz,n),dot(b[i+1].xyz,n),dot(b[i+2].xyz,n));}
N=M;U=uv;A=q.y;Q=q;O=n;gl_Position=vec4(P.x*fit.x+fit.y,P.y*fit.z+fit.w,-P.z*.05,1.);}`
const FS=`precision mediump float;varying vec3 N,Q,O;varying vec2 U;varying float A;uniform sampler2D s,weave;uniform float woven;uniform vec3 light,mid,shade,trim;uniform float glove,far;
void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 skin=texture2D(s,U).rgb;vec3 L=normalize(vec3(-.45*far,.6*far,.75));float d=dot(n,L),w=clamp((d+.45)/1.45,0.,1.),e=pow(1.-clamp(n.z,0.,1.),3.);
vec3 warm=mix(vec3(.46,.27,.27),vec3(1.12,1.06,1.),smoothstep(0.,.95,w));vec3 c=pow(skin,vec3(.86))*1.1*warm;c+=vec3(1.,.9,.85)*pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),26.)*.1;c*=1.-e*.42;
if(glove>.5){float g=dot(skin,vec3(.33));vec3 k=w<.55?mix(shade,mid,w/.55):mix(mid,light,(w-.55)/.45);if(woven>.5){vec3 o=abs(normalize(O));vec3 f=mix(texture2D(weave,Q.xy*.27).rgb,texture2D(weave,Q.zy*.27).rgb,smoothstep(.45,.75,o.x));k=f*(.5+.72*w);g=.56;}k*=.72+g*.5;k+=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),34.)*.3;k*=1.-e*.45;float cuff=smoothstep(-.52,-.5,A);if(A<-.12)k=trim*(.55+.55*w)*(1.-e*.4);c=mix(c,k,cuff);}
float a=smoothstep(-5.6,-2.2,A);gl_FragColor=vec4(c*a,a);}`
async function load(){
 if(state!=='idle'||typeof document==='undefined')return;state='busy'
 try{
  const [raw,picture]=await Promise.all([fetch('./hand/hand.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}),new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='./hand/skin.webp'})])
  const size=new DataView(raw).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,size)));let at=4+size
  const canvas=document.createElement('canvas');gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)throw 0
  canvas.addEventListener('webglcontextlost',()=>{state='lost'})
  const make=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  program=gl.createProgram();gl.attachShader(program,make(gl.VERTEX_SHADER,VS));gl.attachShader(program,make(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program)
  for(const [name,n,type,wide,normal] of [['p',3,gl.UNSIGNED_SHORT,2,true],['n',3,gl.BYTE,1,true],['uv',2,gl.UNSIGNED_SHORT,2,true],['j',4,gl.UNSIGNED_BYTE,1,false],['w',4,gl.UNSIGNED_BYTE,1,true]]){
   const length=head.n*n*wide,buffer=gl.createBuffer(),l=gl.getAttribLocation(program,name);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw,at,length),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,type,normal,0,0);at+=length+(4-length%4)%4
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(raw,at,head.t*2),gl.STATIC_DRAW)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,picture);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.enable(gl.DEPTH_TEST);const where={};for(const k of ['b','lo','hi','fit','light','mid','shade','trim','glove','far','s','weave','woven'])where[k]=gl.getUniformLocation(program,k)
  gl.uniform3fv(where.lo,head.lo);gl.uniform3fv(where.hi,head.hi);model={...head,where,canvas};state='ready';for(const f of waiting)f();waiting.clear()
 }catch(e){state='none';console.warn('The drawn hand stays.',e?.message||'')}
}
const color=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
// Draws the hand onto a flat picture whose own middle is at ox, oy.
export function draw3(g,p,skin,W,H,ox,oy,turned){
 const {where,canvas,t}=model,q=lite()?.75:sharp(1.500);if(canvas.width!==Math.round(W*q)||canvas.height!==Math.round(H*q)){canvas.width=Math.round(W*q);canvas.height=Math.round(H*q)}
 gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 const all=bones(p),flatten=new Float32Array(192);all.forEach((b,i)=>{for(let r=0;r<3;r++){flatten.set(b.m.slice(r*3,r*3+3),i*12+r*4);flatten[i*12+r*4+3]=b.t[r]}})
 gl.uniform4fv(where.b,flatten);const x=2*UNIT/W,y=2*UNIT/H;gl.uniform4f(where.fit,x,(ox-MID[0]*UNIT)*2/W-1,y,1-(oy-45+MID[1]*UNIT)*2/H)
 const wear=skin&&skin!=='bare'&&GLOVES[skin];gl.uniform1f(where.glove,wear?1:0);gl.uniform1f(where.far,turned?-1:1)
 if(wear)[['light',0],['mid',1],['shade',2],['trim',7]].forEach(([k,i])=>gl.uniform3fv(where[k],color(wear[i])))
 const map=wear&&weave(skin);gl.uniform1f(where.woven,map?1:0);if(map){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,map);gl.uniform1i(where.weave,1);gl.activeTexture(gl.TEXTURE0)}
 gl.drawElements(gl.TRIANGLES,t,gl.UNSIGNED_SHORT,0);g.drawImage(canvas,0,0,W,H)
 return all
}
load()
