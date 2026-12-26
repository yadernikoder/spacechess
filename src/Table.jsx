import {rim} from './cards.mjs'
import {BOARDS,LIT} from './looks'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {SQUARES} from '../chess.js'
import {calm} from './spells'
import {guise} from './cards.mjs'
import {PIECES} from './looks'
import {TRAVEL,SLASH,ZAP,FIRE,PELT,WINDUP,GATES,extra} from './timing'
import {lite,sharp} from './lite'

// Two meshes per piece instead of twenty keeps the animated board smooth.
function fuse(group){
 const sets=new Map()
 for(const m of group.children){
  m.updateMatrix()
  const g=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix)
  g.deleteAttribute('uv');sets.set(m.material,[...sets.get(m.material)||[],g]);m.geometry.dispose()
 }
 group.clear()
 for(const [mat,list] of sets){
  const m=new T.Mesh(mergeGeometries(list),mat)
  m.castShadow=m.receiveShadow=true;group.add(m);list.forEach(g=>g.dispose())
 }
 return group
}
export function sculpt(type,white,body,gold){
 const group=new T.Group()
 function part(geo,x,y,z,mat=body){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true
  group.add(m);return m
 }
 const lathe=(profile,mat)=>part(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32),0,0,0,mat)
 const ball=(r,y,x=0,z=0,m)=>part(new T.SphereGeometry(r,18,12),x,y,z,m)
 const block=(w,h,d,x,y,z,m)=>part(new T.BoxGeometry(w,h,d),x,y,z,m)
 const band=(r,y)=>part(new T.TorusGeometry(r,.024,8,32),0,y,0,gold).rotation.x=Math.PI/2
 lathe([[0,0],[.34,0],[.36,.045],[.35,.1],[.29,.15],[.29,.19],[.235,.22],[.18,.32],[.14,.49],[.15,.57],[.24,.61],[.235,.67],[0,.67]])
 band(.335,.115);band(.227,.66)
 if(type==='p'){ball(.238,.88);group.scale.set(.84,.7,.84)}
 if(type==='r'){
  lathe([[.17,.34],[.24,.36],[.25,.69],[.34,.76],[.34,.87],[0,.87]])
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   block(.17,.15,.14,.265*Math.sin(a),.94,.265*Math.cos(a)).rotation.y=a
  }
  band(.328,.77)
 }
 if(type==='b'){
  lathe([[0,.66],[.18,.69],[.243,.82],[.225,.94],[.08,1.16],[0,1.2]])
  ball(.07,1.2,0,0,gold)
  block(.043,.29,.08,.05,1,.16,gold).rotation.z=-.55
 }
 if(type==='n'){
  const shape=new T.Shape()
  ;[[-.28,.64],[-.24,.93],[-.13,1.13],[.08,1.26],[.1,1.15],[.35,.95],[.29,.83],[.06,.9],[.22,.64]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y))
  shape.closePath()
  part(new T.ExtrudeGeometry(shape,{depth:.22,bevelThickness:.045,bevelSize:.036,bevelSegments:3}),0,0,-.11)
  for(const z of [-.158,.158])ball(.038,1.065,.125,z,gold)
  for(let i=0;i<4;i++)block(.085,.1,.24,-.28+i*.05,.86+i*.085,0,gold).rotation.z=-.4
  group.rotation.y=white?-.58:2.56
 }
 if(type==='q'||type==='k'){
  lathe([[0,.66],[.17,.68],[.23,.81],[.28,.96],[.24,1],[0,1]])
  band(.25,.96)
  if(type==='q'){
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    ball(.061,1.06,.23*Math.cos(a),.23*Math.sin(a),gold)
   }
   ball(.135,1.08)
  }else{
   ball(.13,1.044)
   block(.09,.35,.09,0,1.27,0,gold);block(.29,.082,.09,0,1.31,0,gold)
  }
 }
 return fuse(group)
}
// A Santa hat that fits any head. It is on every piece, but only shown to those who wear it.
const HEADS={p:[1.100,.2,1.180],r:[.95,.3,1],b:[1.120,.2,.95],n:[1.200,.2,.95],q:[1.150,.25,1],k:[1.100,.24,1]}
function crownWith(group,type,red,fur){
 const [y,w,tall]=HEADS[type],g=new T.Group(),hat=new T.Mesh(new T.ConeGeometry(w,.46*tall,18,4),red),brim=new T.Mesh(new T.TorusGeometry(w*.98,.055,10,24),fur),tip=new T.Mesh(new T.SphereGeometry(.072,14,10),fur),a=hat.geometry.attributes.position
 // The point of it hangs over to one side.
 for(let i=0;i<a.count;i++){const k=clamp((a.getY(i)/(.46*tall)+.5));a.setX(i,a.getX(i)+k*k*.26);a.setY(i,a.getY(i)-k*k*k*.16)}a.needsUpdate=true;hat.geometry.computeVertexNormals()
 hat.position.y=.23*tall;brim.rotation.x=Math.PI/2;tip.position.set(.27,.46*tall-.17,0);g.add(hat,brim,tip);g.position.set(type==='n'?.06:0,y-.02,0);g.scale.set(1/group.scale.x,1/group.scale.y,1/group.scale.z);g.name='hat';g.visible=false
 g.traverse(m=>{m.castShadow=true});if(type==='p')g.scale.multiplyScalar(.95);group.add(g)
}
const coords=s=>[s.charCodeAt(0)-100.5,4.5-Number(s[1])]
// Bricks in rows, every second row half a brick further.
export function masonry(spots){
 const g=new T.Group(),geo=new T.BoxGeometry(.31,.2,.62),tones=[0xc96a45,0xb4583a,0xd97c52].map(color=>new T.MeshStandardMaterial({color,roughness:.85}))
 for(const [x,z] of spots)for(let r=0;r<4;r++)for(let c=0;c<3;c++){const m=new T.Mesh(geo,tones[(r*2+c)%3]);m.position.set(x+(c-1)*.33+(r%2?.03:-.03),.11+r*.215,z+(r%2?.04:-.04));g.add(m)}
 return g
}
// The way over the border: how far along, and how much of him is still through.
export const across=(x,to,way,k,half)=>{const end=to+way*half*2;let p=x+(end-x)*k;const near=Math.abs(way*p-half);if(way*p>half)p-=way*half*2;return [p,Math.max(.05,Math.min(1,near/.55))]}
// Two tall gates, one along each side of the board, leaning outwards so that everybody can see into them.
export function gateways(half,length,z=0){
 const g=new T.Group(),spin=[]
 for(const way of [-1,1]){
  const c=document.createElement('canvas');c.width=c.height=256;const p=c.getContext('2d'),color=way<0?'#5cc8ff':'#ffa03c';p.translate(128,128);p.lineCap='round'
  for(let i=0;i<104;i++){const arm=i%4,t=(i>>2)/26,a=arm*Math.PI/2+t*5;p.strokeStyle=arm%2?'#ffffff':color;p.globalAlpha=.25+.75*(1-t);p.lineWidth=5+12*t;p.beginPath();p.arc(0,0,16+t*104,a,a+.5);p.stroke()}
  const lean=new T.Group(),flat=new T.Group(),map=new T.CanvasTexture(c),disc=new T.CircleGeometry(1,48),dark=new T.Mesh(disc,new T.MeshBasicMaterial({color:0x07061a,transparent:true,opacity:.93,side:T.DoubleSide})),swirl=new T.Mesh(disc,new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})),rim=new T.Mesh(new T.TorusGeometry(1,.055,10,64),new T.MeshBasicMaterial({color}))
  swirl.position.z=.02;flat.add(dark,swirl,rim);flat.scale.set(length/2,.78,1);flat.rotation.y=-way*Math.PI/2;lean.add(flat);lean.rotation.z=-way*.62;lean.position.set(way*(half+.72),.5,z);g.add(lean);spin.push(now=>{swirl.rotation.z=way*now/900})
 }
 g.userData.turn=now=>spin.forEach(f=>f(now));return g
}
const smooth=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t))
let greeted=false
export function Table({board,flipped,from,moves,active,last,tap,disabled,fallback,hue,lead,mask,glow,loser,api,undone,golden,ice,ghost,fog,banned,owner,check,pits,gates,armor,bombs,skins,gone,edge,crack,plank,lens,fakes,picks,armor2,bricks,rot,sides}){
 const ref=useRef(),sceneRef=useRef(),handler=useRef(),live=useRef({}),first=useRef(true),iced=useRef(null)
 handler.current=s=>{if(!disabled)tap(s)}
 useEffect(()=>{
  const canvas=ref.current
  let renderer
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{fallback();return}
  canvas.addEventListener('webglcontextlost',fallback)
  renderer.setPixelRatio(sharp(2))
  renderer.localClippingEnabled=true;renderer.shadowMap.enabled=!lite()
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,60)
  const material=(color,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.35})
  const gold=material(0xffbf55,.48),goldW=material(0xffbf55,.48),goldB=material(0xffbf55,.48),ivory=material(0xffedd5),onyx=material(0x40204e)
  const tiles=[],models={},figures=new T.Group(),effects=new T.Group(),markers=new T.Group()
  scene.add(figures,effects,markers,new T.HemisphereLight(0xfff4fc,0x9673b0,1.6))
  const sun=new T.DirectionalLight(0xffedcf,2.4)
  sun.position.set(-5,10,4);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018
  const glint=new T.DirectionalLight(0x99dfff,2.6)
  glint.position.set(3,3,-6);scene.add(sun,glint)
  const crown=new T.MeshStandardMaterial({color:0xffc93c,metalness:.85,roughness:.22,emissive:0xb06a00,emissiveIntensity:.55})
  const spark=new T.PointLight(0xffffff,0,7,1.6);scene.add(spark)
  function box(size,h,y,mat,x=0,z=0){
   const m=new T.Mesh(new T.BoxGeometry(size,h,size),mat)
   m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m
  }
  const rimMat=material(0x2a1833),edgeMat=material(0x6c3544);const slabs=[box(8.5,.32,-.29,rimMat),box(8.53,.055,-.165,gold),box(8.38,.11,-.09,edgeMat)]
  for(const s of SQUARES){
   const [x,z]=coords(s),tile=box(.997,.1,-.05,material(0xffffff),x,z)
   tile.name=s;tiles.push(tile)
  }
  // The dial under the board turns and lights up with whichever card is raised.
  const dial=new T.Group(),dialMat=new T.MeshBasicMaterial({color:0xd9a764,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
  for(const [a,b] of [[6.25,6.31],[6.85,6.88],[5.98,6]])dial.add(new T.Mesh(new T.RingGeometry(a,b,120),dialMat))
  for(let i=0;i<48;i++){
   const long=i%4===0,m=new T.Mesh(new T.PlaneGeometry(long?.05:.025,long?.46:.2),dialMat),a=i*Math.PI/24
   m.position.set(Math.sin(a)*6.58,Math.cos(a)*6.58,0);m.rotation.z=-a;dial.add(m)
  }
  for(let i=0;i<8;i++){
   const a=(i+.5)*Math.PI/4,m=new T.Mesh(new T.CircleGeometry(.13,4),dialMat)
   m.position.set(Math.sin(a)*7.1,Math.cos(a)*7.1,0);m.rotation.z=-a;dial.add(m)
  }
  dial.rotation.x=-Math.PI/2;dial.position.y=-.46;dial.scale.setScalar(.95);scene.add(dial)
  const santa=new T.MeshStandardMaterial({color:0xd81f2a,roughness:.75}),fur=new T.MeshStandardMaterial({color:0xffffff,roughness:.95})
  for(const color of ['w','b'])for(const type of 'rnbqkp')
   crownWith(models[color+type]=sculpt(type,color==='w',color==='w'?ivory:onyx,color==='w'?goldW:goldB),type,santa,fur)
  const chip=new T.TetrahedronGeometry(.13),halo=new T.RingGeometry(.36,.43,40),dot=new T.CircleGeometry(.17,32),wave=new T.RingGeometry(.9,1,64),wave3=new T.RingGeometry(.93,1,72)
  const ray=new T.Raycaster(),home=new T.Vector3(),look=new T.Vector3()
  const state=sceneRef.current={rimMat,edgeMat,slabs,scene,tiles,figures,effects,markers,models,camera,spark,dialMat,home,look,chip,halo,dot,wave,gold,goldW,goldB,ivory,onyx,crown,anims:[],spin:new Set(),frame:0,shake:0,zoom:1,past:0}
  function tick(now){
   state.frame=0
   const dt=Math.min(.05,(now-state.past)/1000||.016);state.past=now
   const running=state.anims
   state.anims=[]
   const kept=running.filter(fn=>fn(now,dt)!==false)
   state.anims=[...kept,...state.anims]
   let moving=state.anims.length>0||live.current.active
   if(state.spin.size&&!calm()){for(const fn of state.spin)fn(now);moving=true}
   for(const f of figures.children){
    const u=f.userData
    if(u.busy)continue
    u.lift+=(u.goal-u.lift)*(1-Math.exp(-dt*16))
    if(Math.abs(u.goal-u.lift)>.004)moving=true;else u.lift=u.goal
    f.position.y=u.lift+(u.ready?Math.sin(now/260+f.position.x)*.045:0)
   }
   markers.children.forEach((m,i)=>{const k=1+Math.sin(now/210+i)*.07;m.scale.set(k,k,1)})
   if(markers.children.length&&!calm())moving=true
   const armed=live.current.active,c=live.current.color
   dialMat.opacity+=((armed||spark.intensity>1?.85:.3)-dialMat.opacity)*.09
   dialMat.color.lerp(c,.09)
   if(!calm())dial.rotation.z+=dt*(armed||spark.intensity>1?.35:.05)
   if(Math.abs(dialMat.opacity-(armed?.85:.3))>.02)moving=true
   state.shake*=Math.exp(-dt*9)
   camera.position.copy(home).multiplyScalar(state.zoom)
   if(state.shake>.003){camera.position.x+=(Math.random()-.5)*state.shake;camera.position.y+=(Math.random()-.5)*state.shake;moving=true}
   camera.lookAt(look)
   renderer.render(scene,camera)
   if(moving)state.kick()
  }
  state.kick=()=>{if(!state.frame)state.frame=requestAnimationFrame(tick)}
  live.current.color=new T.Color(0xd9a764)
  // Looking closer is cutting a smaller window out of the same picture, so it stays sharp.
  const focus=p=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(!p||p.z===1)camera.clearViewOffset();else{const x=p.x+(p.z-1)*canvas.offsetLeft,y=p.y+(p.z-1)*canvas.offsetTop;camera.setViewOffset(w,h,-x/p.z,-y/p.z,w/p.z,h/p.z)}state.kick()}
  const resize=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix()
   renderer.setSize(w,h,false);focus(lens?.current);tick(performance.now())
  })
  resize.observe(canvas)
  function at(x,y){
   const r=canvas.getBoundingClientRect()
   if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null
   ray.setFromCamera(new T.Vector2((x-r.left)*2/r.width-1,1-(y-r.top)*2/r.height),camera)
   const hit=ray.intersectObjects([...tiles,...figures.children],true)[0]
   return hit?hit.object.name||hit.object.parent.name:null
  }
  function locate(s,h=0){
   const r=canvas.getBoundingClientRect(),[x,z]=coords(s)
   camera.position.copy(home);camera.lookAt(look);camera.updateMatrixWorld()
   const p=dx=>{const v=new T.Vector3(x+dx,h,z).project(camera);return [r.left+(v.x+1)*r.width/2,r.top+(1-v.y)*r.height/2]}
   const [u,v]=p(0)
   return {x:u,y:v,size:p(.5)[0]-p(-.5)[0]}
  }
  const quake=(power=1)=>{
   if(calm())return
   state.shake=.6*power
   const t0=performance.now(),jumps=figures.children.filter(f=>!f.userData.busy).map(f=>[f,(.12+Math.random()*.4)*power,Math.random()*60])
   state.anims.push(now=>{
    let more=false
    for(const [f,h,wait] of jumps){const t=(now-t0-wait)/360;if(t<1)more=true;if(t>0&&!f.userData.busy)f.position.y=f.userData.lift+(t<1?Math.sin(t*Math.PI)*h:0)}
    return more
   })
   state.kick()
  }
  // A fist on the table: a ring runs over the board, and squares and pieces jump as it passes.
  const punch=far=>{
   if(calm())return
   state.shake=1.1
   const t0=performance.now(),z0=far?-4.6:4.6,x0=0,men=figures.children.filter(f=>!f.userData.busy).map(f=>[f,Math.hypot(f.position.x-x0,f.position.z-z0)]),floor=tiles.map(t=>[t,Math.hypot(t.position.x-x0,t.position.z-z0)])
   const mat=new T.MeshBasicMaterial({color:0xffc27a,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}),ring=new T.Mesh(wave3,mat);ring.rotation.x=-Math.PI/2;ring.position.set(x0,.06,z0);effects.add(ring)
   state.anims.push(now=>{
    const t=now-t0,front=t/92;let more=t<1500
    ring.scale.setScalar(Math.max(.01,front));mat.opacity=Math.max(0,.9-front/11)
    for(const [f,d] of men){const k=(front-d)/4.600;if(k<1)more=true;if(!f.userData.busy){f.position.y=f.userData.lift+(k>0&&k<1?Math.sin(k*Math.PI)*(1.75-d*.095):0);f.rotation.z=k>0&&k<1?Math.sin(k*Math.PI*2)*.2:0}}
    for(const [f,d] of floor){const k=(front-d)/2.200;f.position.y=-.05+(k>0&&k<1?Math.sin(k*Math.PI)*.24:0)}
    if(!more){effects.remove(ring);mat.dispose()}
    return more
   })
   state.kick()
  }
  // Where the piece in motion is on screen right now, for the hand that carries it.
  const grip=()=>{
   const m=state.mover;if(!m)return null
   const r=canvas.getBoundingClientRect(),v=new T.Vector3(m.position.x,m.position.y+.75,m.position.z).project(camera)
   return {x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}
  }
  const shrink=s=>{const f=figures.children.find(v=>v.name===s);if(!f||calm())return;const base=f.scale.clone(),t0=performance.now();state.anims.push(now=>{const t=Math.min(1,(now-t0)/900),k=t<.74?1.25-t/.74*1.1+Math.sin(t*34)*.09*(1-t):t<.9?.15+(t-.74)/.16*1.1:1.25-(t-.9)/.1*.25;f.scale.copy(base).multiplyScalar(Math.max(.08,t===1?1:k));f.rotation.z=t<.74?Math.sin(t*40)*.22*(1-t):0;return t<1});state.kick()}
  // A zombie staggers over, a tilt with every step.
  const lurch=(l,wait)=>{
   const f=figures.children.find(v=>v.name===l.to),up=l.rise&&figures.children.find(v=>v.name===l.rise.square);if(!f)return
   const [ax,az]=coords(l.from),[bx,bz]=coords(l.to),t0=performance.now()+wait,big=up?.scale.clone();f.userData.busy=true;f.position.x=ax;f.position.z=az;if(up)up.visible=false
   state.anims.push(now=>{const t=clamp((now-t0)/720),k=smooth(t),r=clamp((now-t0-820)/520);f.position.x=ax+(bx-ax)*k;f.position.z=az+(bz-az)*k;f.rotation.z=Math.sin(t*Math.PI*4)*.24*(1-t*.3);f.position.y=Math.abs(Math.sin(t*Math.PI*4))*.09
    if(up&&r>0){up.visible=true;up.scale.copy(big).multiplyScalar(Math.max(.02,r));up.rotation.z=(1-r)*1.2}
    if(t<1||up&&r<1)return true;f.rotation.z=0;f.position.y=0;f.userData.busy=false;if(up){up.rotation.z=0;up.scale.copy(big)}return false});state.kick()
  }
  api.current={lurch,shrink,lens:focus,quake,wave:punch,at,grip,locate:(s,h)=>{const p=locate(s,h);p.size=Math.abs(p.size);return p}}
  const click=e=>{const s=at(e.clientX,e.clientY);if(s)handler.current(s)}
  const hover=e=>{
   const s=e.type==='pointermove'?at(e.clientX,e.clientY):null
   if(s!==live.current.hover){live.current.hover=s;live.current.goals?.()}
  }
  canvas.addEventListener('click',click);canvas.addEventListener('pointermove',hover);canvas.addEventListener('pointerleave',hover)
  return ()=>{
   canvas.removeEventListener('webglcontextlost',fallback);cancelAnimationFrame(state.frame);state.kick=()=>{};resize.disconnect();api.current=null
   canvas.removeEventListener('click',click);canvas.removeEventListener('pointermove',hover);canvas.removeEventListener('pointerleave',hover)
   figures.clear();markers.clear();effects.clear()
   for(const obj of [scene,...Object.values(models)])obj.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   for(const g of [chip,halo,dot,wave,wave3,crown])g.dispose()
   renderer.dispose()
  }
 },[])
 // Each side wears its own pieces.
 useEffect(()=>{
  const state=sceneRef.current;if(!state)return
  for(const [c,body,trim,plain] of [['w',state.ivory,state.goldW,0xffedd5],['b',state.onyx,state.goldB,0x40204e]]){
   const p=PIECES[skins?.[c]?.piece]?.hat?null:PIECES[skins?.[c]?.piece],hat=!!PIECES[skins?.[c]?.piece]?.hat;for(const t of 'prnbqk')state.models[c+t]?.traverse(o=>{if(o.name==='hat')o.visible=hat});for(const f of state.figures.children)if(f.userData.side===c)f.traverse(o=>{if(o.name==='hat')o.visible=hat})
   body.color.set(p?p[c][c==='w'?1:0]:plain);if(p&&c==='b')body.color.lerp(new T.Color(p.b[1]),.55);body.metalness=p?.metal??.12;body.roughness=p?.metal?.25:.35
   body.emissive.set(p?.glow?.[c]||0);body.emissiveIntensity=p?.glow?.55:0;trim.color.set(p?.trim||0xffbf55)
  }
  state.kick()
 },[skins?.w?.piece,skins?.b?.piece])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  const {figures,effects,models,home,look,spark}=state
  home.set(0,11.2,flipped?-9.2:9.2);look.set(0,.1,flipped?-.5:.5)
  figures.clear()
  let mover
  const put=(p,s)=>{
   const [x,z]=coords(s),obj=models[p.color+p.type].clone()
   obj.name=s;obj.position.set(x,0,z);obj.userData={lift:0,goal:0,rot:obj.rotation.y,side:p.color};figures.add(obj)
   return obj
  }
  for(const s of SQUARES){
   const p=board.get(s)
   if(!p)continue
   const obj=put(p,s)
   if((last?.back?last.from:last?.exit||last?.to)===s)mover=obj
  }
  state.mover=mover
  const opening=first.current
  first.current=false
  const trash=[]
  if(!calm()&&opening&&!greeted){
   greeted=true
   const start=performance.now()
   for(const f of figures.children){
    f.userData.busy=true;f.position.y=6;f.visible=false
    const wait=260+(Math.abs(f.position.x)*70+(4-Math.abs(f.position.z))*150)
    state.anims.push(now=>{
     const t=(now-start-wait)/420
     if(t<0)return
     f.visible=true
     const k=clamp(t)
     f.position.y=k<.8?5*(1-(k/.8)**2):Math.sin((k-.8)/.2*Math.PI)*.14
     if(k===1){f.position.y=0;f.userData.busy=false;return false}
    })
   }
   state.anims.push(now=>{const t=clamp((now-start)/1200);state.zoom=1+.35*(1-smooth(t))**2;return t<1})
  }else if(!calm()&&!opening&&undone){
   // Time runs backwards: the newest move leaves first.
   const start=performance.now()+lead
   undone.forEach((u,i)=>{
    const obj=figures.children.find(f=>f.name===u.from)
    if(!obj)return
    const [x,z]=coords(u.to),[a,b]=coords(u.from),begin=start+i*420
    const covered=i>0&&undone[0].to===u.to
    obj.userData.busy=true;obj.position.set(x,0,z);obj.visible=!covered
    state.anims.push(now=>{
     const t=clamp((now-begin)/400),k=smooth(t)
     if(now>=begin)obj.visible=true
     obj.position.set(x+(a-x)*k,Math.sin(t*Math.PI)*.7,z+(b-z)*k);obj.rotation.y=obj.userData.rot-k*Math.PI*2
     if(t===1){obj.rotation.y=obj.userData.rot;obj.userData.busy=false;return false}
    })
   })
   state.anims.push(now=>{const t=clamp((now-start)/840);spark.color.set(0x8ff0ff);spark.position.set(0,3,0);spark.intensity=Math.sin(t*Math.PI)*40;if(t===1)return false})
  }else if(!calm()&&!opening&&mover){
   const [x,z]=coords(last.from),[tx,tz]=coords(last.to),to=new T.Vector3(tx,0,tz),start=performance.now()+lead
   const color=new T.Color(glow||'#ffd58a'),cast=!!glow
   const tower=last.rook&&figures.children.find(f=>f.name===last.rook.to)
   const partner=tower?last.rook:last.swap?{from:last.to,to:last.from}:null,follower=tower||last.swap&&figures.children.find(f=>f.name===last.from)
   if(follower){
    const tower=follower,[rx,rz]=coords(partner.from),end=tower.position.clone()
    tower.userData.busy=true;tower.position.set(rx,0,rz)
    state.anims.push(now=>{const t=clamp((now-start-140)/TRAVEL),k=smooth(t);tower.position.set(rx+(end.x-rx)*k,Math.sin(t*Math.PI)*(last.swap?1.5:.35),rz+(end.z-rz)*k);if(t===1){tower.userData.busy=false;return false}})
   }
   const dx=to.x-x,dz=to.z-z,style=last.defender&&!last.back&&!last.seam?skins?.[last.color]?.take:null,flip=style==='backflip',kick=style==='dropkick',high=last.yeet?3.1:kick?1.35:flip?2.3:cast?1.9:mask==='n'||board.get(last.exit||last.to)?.type==='n'?1.5:.06,long=Math.hypot(dx,dz)||1,stand=style==='sword'?Math.max(0,1-.95/long):1
   mover.userData.busy=true;mover.position.set(x,0,z)
   let victim=last.defender&&put(last.defender,last.victim||last.to),shell,skin
   if(victim)victim.userData.busy=true
   if(cast){
    mover.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.copy(color);m.material.emissiveIntensity=0;trash.push(m.material)}})
    if(mask){
     skin=new T.MeshBasicMaterial({color,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});trash.push(skin)
     shell=models[last.color+mask].clone();shell.traverse(m=>{if(m.isMesh){m.material=skin;m.castShadow=false}})
     shell.scale.multiplyScalar(1.32);effects.add(shell)
    }
   }
   const shine=v=>{if(cast)mover.traverse(m=>{if(m.isMesh)m.material.emissiveIntensity=v})}
   const angle=mover.userData.rot
   let struck=false,blade=null
   const forge=()=>{const g=new T.Group(),s=new T.Group(),add=(geo,color,y,metal=.7)=>{const mat=new T.MeshStandardMaterial({color,metalness:metal,roughness:.2,emissive:color,emissiveIntensity:.25}),m=new T.Mesh(geo,mat);m.position.y=y;m.castShadow=true;s.add(m);trash.push(mat,geo)};add(new T.BoxGeometry(.13,1.35,.035),0xe4f2ff,.98);add(new T.ConeGeometry(.092,.2,4),0xe4f2ff,1.74);add(new T.BoxGeometry(.46,.08,.1),0xffbf3a,.28);add(new T.CylinderGeometry(.04,.04,.3,10),0x8a2c44,.1,.1);add(new T.SphereGeometry(.07,12,8),0xffbf3a,-.06);g.add(s);return g}
   const strike=()=>{
    struck=true
    state.shake=victim?.42:cast?.26:.07
    const ring=new T.Mesh(state.wave,new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
    trash.push(ring.material);ring.rotation.x=-Math.PI/2;ring.position.set(to.x,.03,to.z);effects.add(ring)
    const t0=performance.now(),size=cast?2.8:victim?2:.95
    state.anims.push(now=>{const t=clamp((now-t0)/520),k=.3+size*(1-(1-t)**3);ring.scale.set(k,k,1);ring.material.opacity=(cast||victim?.9:.35)*(1-t);if(t===1){effects.remove(ring);return false}})
    if(!victim)return
    const at=victim.position.clone(),body=last.defender.color==='w'?state.ivory:state.onyx
    figures.remove(victim)
    const run=(ms,step)=>{const b=performance.now();state.anims.push((now,dt)=>{const t=clamp((now-b)/ms);step(t,dt);if(t===1){effects.remove(...gone);return false}})},gone=[]
    if(style==='laser'){
     // Nothing is left of him but a scorch and a few sparks.
     const burnt=new T.Mesh(state.dot,new T.MeshBasicMaterial({color:0x120304,transparent:true,opacity:.85,depthWrite:false}));trash.push(burnt.material)
     burnt.rotation.x=-Math.PI/2;burnt.position.set(at.x,.02,at.z);burnt.scale.setScalar(2.1);effects.add(burnt);gone.push(burnt)
     spark.color.set(0xff2036);spark.position.set(at.x,1,at.z);run(1500,t=>{burnt.material.opacity=.85*(1-t);if(t<.2)spark.intensity=26*(1-t*5)});return
    }
    // Out of the picture: the rest of his trip is drawn over the whole screen.
    if(style==='dropkick'){victim.visible=false;return}
    if(style==='snowball'){
     // Hit in the face: he goes white and is knocked off the table.
     const v=new T.Vector3(dx/long*6.500,5,dz/long*6.500),snow=new T.MeshStandardMaterial({color:0xffffff,roughness:.9});trash.push(snow);victim.traverse(m=>{if(m.isMesh)m.material=snow});victim.visible=true;effects.add(victim);gone.push(victim)
     run(1000,(t,dt)=>{v.y-=14*dt;victim.position.addScaledVector(v,dt);victim.rotation.x+=7*dt*(dz/long||.3);victim.rotation.z-=7*dt*(dx/long||.3);victim.scale.multiplyScalar(1-dt*.7)});return
    }
    if(style==='gift'){
     // Wrapped up on the spot, and off he goes.
     const g=new T.Group(),red=new T.MeshStandardMaterial({color:0xe03038,roughness:.5}),tape=new T.MeshStandardMaterial({color:0xffd86a,roughness:.35,metalness:.2}),part=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);trash.push(geo);return m};trash.push(red,tape)
     part(new T.BoxGeometry(.66,.58,.66),red,0,.3,0);part(new T.BoxGeometry(.74,.16,.74),red,0,.64,0);part(new T.BoxGeometry(.14,.74,.76),tape,0,.37,0);part(new T.BoxGeometry(.76,.74,.14),tape,0,.37,0)
     for(const k of [-1,1]){const b=part(new T.TorusGeometry(.13,.045,8,20),tape,k*.13,.82,0);b.rotation.y=.5*k;b.rotation.z=k*.5}
     effects.add(g);gone.push(g);g.position.copy(at)
     run(1250,t=>{const p=t<.22?1.200*smooth(t/.22):t<.3?1.200-.2*(t-.22)/.08:1,up=smooth(clamp((t-.42)/.58));g.scale.setScalar(Math.max(.01,p*(1-up*.85)));g.position.y=(t<.42?Math.abs(Math.sin(clamp((t-.3)/.12)*Math.PI))*.22:0)+up*4.200;g.rotation.y=up*9});return
    }
    if(style==='fling'){
     // One touch and he is gone, tumbling off the board.
     const v=new T.Vector3(dx/long*8+(Math.random()-.5)*3,7.5,dz/long*8);victim.visible=true;effects.add(victim);gone.push(victim)
     run(1300,(t,dt)=>{v.y-=12*dt;victim.position.addScaledVector(v,dt);victim.rotation.x+=9*dt;victim.rotation.z+=13*dt;victim.scale.multiplyScalar(1-dt*.5)});return
    }
    if(style==='sword'){
     // Two halves of the same piece, cut along the blade. The upper one slides off.
     const side=new T.Vector3(-dz/long,0,dx/long),normal=side.clone().multiplyScalar(.75).add(new T.Vector3(0,1,0)).normalize(),mid=at.clone().add(new T.Vector3(0,.5,0))
     for(const up of [1,-1]){
      const half=victim.clone(),plane=new T.Plane().setFromNormalAndCoplanarPoint(normal.clone().multiplyScalar(up),mid),rest=plane.clone(),move=new T.Vector3()
      half.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.clippingPlanes=[plane];m.material.side=T.DoubleSide;m.material.transparent=true;trash.push(m.material)}})
      effects.add(half);gone.push(half)
      run(980,t=>{move.copy(side).multiplyScalar(up*-(t*(up>0?1.5:.25))).setY(up>0?-t*t*1.6:0);half.position.copy(at).add(move);plane.copy(rest).translate(move);half.traverse(m=>{if(m.isMesh)m.material.opacity=clamp((1-t)*2.4)})})
     }
     return
    }
    const bits=Array.from({length:26},(_,i)=>{
     const m=new T.Mesh(state.chip,i%5?body:state.gold),a=Math.random()*7,v=1+Math.random()*3
     m.castShadow=true;m.position.set(at.x,.15+Math.random()*.8,at.z);m.scale.setScalar(.6+Math.random())
     m.userData={v:[Math.cos(a)*v+dx*.35,2+Math.random()*4,Math.sin(a)*v+dz*.35],s:m.scale.x,r:Math.random()*14}
     effects.add(m);return m
    })
    state.anims.push((now,dt)=>{
     const t=(now-t0)/1150
     for(const m of bits){
      const u=m.userData;u.v[1]-=13*dt
      m.position.x+=u.v[0]*dt;m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt
      if(m.position.y<.05){m.position.y=.05;u.v[1]*=-.38;u.v[0]*=.7;u.v[2]*=.7}
      m.rotation.x+=u.r*dt;m.rotation.y+=u.r*dt*.7
      m.scale.setScalar(u.s*clamp((1-t)*2.6))
     }
     if(t>=1){effects.remove(...bits);return false}
    })
   }
   state.anims.push(now=>{
    let wait=now-start
    if(wait<0){
     // The piece charges while its cards burn above it.
     const k=smooth(clamp((wait+560)/560))
     mover.position.y=k*.5;mover.rotation.y=angle+k*k*Math.PI*2;shine(k*1.1)
     spark.color.copy(color);spark.intensity=k*11;spark.position.set(x,1.5,z)
     if(shell){skin.opacity=k*.4;shell.position.set(x,k*.5,z);shell.rotation.y=mover.rotation.y}
     return
    }
    if(style==='laser'||style==='snowball'){
     // One look, or one snowball, and the square is free. Only then does he set off.
     const [hit,go]=style==='laser'?[FIRE,ZAP]:[PELT,WINDUP]
     if(wait>=hit&&!struck)strike()
     if(wait<go)return
     wait-=go
    }
    const t=Math.min(1,wait/TRAVEL),u=smooth(t)*stand
    if(style==='teleport'){
     // Folds away here, unfolds there.
     const k=t<.45?1-t/.45:clamp((t-.55)/.45),there=t>=.5,base=models[board.get(last.exit||last.to).color+board.get(last.exit||last.to).type].scale
     mover.position.set(there?to.x:x,(1-k)*.9,there?to.z:z);mover.scale.copy(base).multiplyScalar(Math.max(.01,k));mover.rotation.set(0,angle+(1-k)*Math.PI*3,0)
     spark.color.set(0x8fdcff);spark.position.set(mover.position.x,1.2,mover.position.z);spark.intensity=(1-k)*22
     if(t<1)return
     spark.intensity=0
    }else if(last.seam){const [px,s]=across(x,to.x,last.seam,u,5-(sides||1)),size=models[last.color+(board.get(last.to)?.type||'p')].scale;mover.position.set(px,(cast?.5*(1-u):0)+Math.sin(t*Math.PI)*high,z+dz*u);mover.scale.copy(size).multiplyScalar(s)}
    else mover.position.set(x+dx*u,(cast?.5*(1-u):0)+Math.sin(t*Math.PI)*high,z+dz*u)
    if(flip){
     const e=smooth(clamp((t-.08)/.84))*Math.PI*2;mover.quaternion.setFromAxisAngle(new T.Vector3(-dz/long,0,dx/long),e).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle))
     const lift=.55;mover.position.y+=lift*(1-Math.cos(e));mover.position.x+=-dx/long*0
     if(t===1)mover.rotation.set(0,angle,0)
    }else if(kick||last.yeet){
     // Both feet first.
     const tilt=kick?Math.sin(Math.min(1,t*1.15)*Math.PI)*-1.5:-smooth(t)*Math.PI*4;mover.quaternion.setFromAxisAngle(new T.Vector3(-dz/long,0,dx/long),tilt*-1).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));if(t===1)mover.rotation.set(0,angle,0)
    }else if(style!=='teleport')mover.rotation.set(dz*.1*Math.sin(t*Math.PI)*(high>.5),angle,-dx*.1*Math.sin(t*Math.PI)*(high>.5))
    if(cast){spark.position.set(mover.position.x,mover.position.y+1,mover.position.z)}
    if(shell){shell.position.copy(mover.position);shell.rotation.copy(mover.rotation)}
    if(t<1)return
    if(style==='sword'&&wait<TRAVEL+SLASH){
     // Draws, swings, then steps onto the square.
     const q=clamp((wait-TRAVEL)/SLASH),pull=smooth(clamp(q/.3)),cut=clamp((q-.34)/.18),step=smooth(clamp((q-.62)/.38)),yaw=Math.atan2(dx,dz)
     if(!blade){blade=forge();effects.add(blade)}
     blade.visible=q<.75;blade.position.set(mover.position.x,.62,mover.position.z);blade.scale.setScalar(pull*(1-clamp((q-.6)/.15)));blade.rotation.set(0,yaw+1.5-cut*3,0);blade.children[0].rotation.x=1.15+cut*.5
     if(cut>=.55&&!struck)strike()
     mover.position.set(x+dx*(stand+(1-stand)*step),0,z+dz*(stand+(1-stand)*step));mover.rotation.y=angle+Math.sin(cut*Math.PI)*-.5
     return
    }
    if(blade){effects.remove(blade);blade=null;mover.position.set(to.x,0,to.z);mover.rotation.y=angle}
    if(!struck)strike()
    if(last.back){
     const r=clamp((wait-TRAVEL)/TRAVEL),e=smooth(r)
     mover.position.set(to.x+(x-to.x)*e,Math.sin(r*Math.PI)*1.5,to.z+(z-to.z)*e);mover.rotation.set(0,angle+r*Math.PI*6,0)
     shine(1.1*(1-r));spark.intensity=cast?12*(1-r):0
     if(r===1){mover.rotation.y=angle;mover.position.y=0;mover.userData.busy=false;return false}
     return
    }
    let calmed=wait-TRAVEL-(style==='sword'?SLASH:0)
    if(last.exit){
     // Swallowed by one gate, spat out by the other.
     const r=clamp(calmed/420),[ex,ez]=coords(last.exit),k=Math.abs(1-r*2),size=models[board.get(last.exit).color+board.get(last.exit).type].scale
     mover.position.set(r<.5?to.x:ex,r<.5?-.2*(1-k):Math.sin((r-.5)*2*Math.PI)*.5,r<.5?to.z:ez);mover.rotation.set(0,angle+r*Math.PI*4,0);mover.scale.copy(size).multiplyScalar(Math.max(.01,k))
     if(shell)shell.visible=false
     if(r<1)return
     mover.rotation.y=angle;calmed-=420
    }
    const s=clamp(calmed/360),q=Math.sin(s*Math.PI*2)*(1-s)*.13
    const kind=board.get(last.exit||last.to);if(!kind){mover.userData.busy=false;return false}
    const base=models[kind.color+kind.type].scale
    mover.scale.set(base.x*(1+q),base.y*(1-q*1.3),base.z*(1+q))
    shine(1.1*(1-s));spark.intensity=cast?17*(1-s)**2:0
    if(shell){skin.opacity=.4*(1-s);shell.scale.copy(models[last.color+mask].scale).multiplyScalar(1.32+s*.9)}
    if(s===1){mover.scale.copy(base);mover.userData.busy=false;return false}
   })
  }
  state.kick()
  return ()=>{
   state.anims=[];spark.intensity=0;state.zoom=1;effects.clear();trash.forEach(m=>m.dispose())
  }
 },[board,flipped])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  const color=new T.Color(hue||'#ffcf6b'),trash=[]
  Object.assign(live.current,{active:active&&!calm(),color})
  state.markers.clear()
  const mark=(s,geo,opacity)=>{
   const [x,z]=coords(s),m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}))
   m.rotation.x=-Math.PI/2;m.position.set(x,.014,z);trash.push(m.material);state.markers.add(m)
  }
  if(state.rimMat){const wood=BOARDS[plank];state.rimMat.color.set(wood?wood[4]:0x2a1833);state.edgeMat.color.set(wood?wood[5]:0x6c3544)}
  if(state.bulbs)state.bulbs.visible=!!LIT[plank]
  if(LIT[plank]&&!state.bulbs){
   // A string of lights along the edge.
   const g=state.bulbs=new T.Group(),geo=new T.SphereGeometry(.085,12,8),mats=LIT[plank].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9,roughness:.3}))
   for(let i=0;i<48;i++){const k=i%12/12*8.340-4.170,e=i/12|0,m=new T.Mesh(geo,mats[i%4]);m.position.set([k,4.170,-k,-4.170][e],.02,[-4.170,k,4.170,-k][e]);g.add(m)}state.scene.add(g)
  }
  state.tiles.forEach((tile,i)=>{
   const s=tile.name,p=board.get(s)
   const target=moves.some(m=>m.from===from&&m.to===s)
   const ready=active&&!from&&moves.some(m=>m.from===s)
   const royal=p?.type==='k'&&p.color===board.turn()&&check
   const wood=BOARDS[plank],hot=last&&[last.from,last.to,last.exit].includes(s)
   tile.material.color.set(wood?wood[((i+(i>>3))%2?1:0)+(hot?2:0)]:(i+(i>>3))%2?0x68415d:0xe8bc9b)
   if(hot&&!wood)tile.material.color.lerp(new T.Color(0xd98a3d),.5)
   if(target||ready||from===s)tile.material.color.lerp(color,target?.42:.55)
   if(royal)tile.material.color.set(0xf03d62)
   tile.material.emissive.copy(royal?new T.Color(0xf03d62):color);tile.material.emissiveIntensity=royal?.45:target||ready||from===s?.18:0
   if(target)mark(s,p?state.halo:state.dot,.95)
   if(ready)mark(s,p?state.halo:state.dot,p?.95:.55)
  })
  const goals=live.current.goals=()=>{
   for(const f of state.figures.children){
    const s=f.name,ready=active&&!from&&moves.some(m=>m.from===s),own=!disabled&&board.get(s)?.color===board.turn()&&moves.some(m=>m.from===s)
    f.userData.ready=ready&&!calm()
    f.userData.goal=s===from?.5:ready?live.current.hover===s?.34:.16:own&&live.current.hover===s?.17:0
   }
   const h=live.current.hover
   ref.current.style.cursor=h&&!disabled&&moves.some(m=>m.from===h||m.from===from&&m.to===h)?'pointer':'default'
   state.kick()
  }
  goals()
  return ()=>trash.forEach(m=>m.dispose())
 },[plank,board,active,from,moves,last,hue,disabled,check])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  for(const f of state.figures.children){
   const p=board.get(f.name)
   if(p?.type!=='k')continue
   const body=p.color==='w'?state.ivory:state.onyx
   f.children.forEach((m,i)=>{if(p.color===golden)m.material=state.crown;else if(m.material===state.crown)m.material=i?(p.color==='w'?state.goldW:state.goldB):body})
  }
  state.kick()
 },[board,golden,flipped])
 // Muddled boards only change what is drawn. The piece in hand shows its true figure.
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||fog==null)return
  const dress=(f,type)=>{
   const p=board.get(f.name);if(!p)return
   const model=state.models[p.color+type]
   f.children.forEach((m,i)=>{m.geometry=model.children[i].geometry})
   if(!f.userData.busy){f.scale.copy(model.scale);f.rotation.y=model.rotation.y}
   f.userData.rot=model.rotation.y
  }
  for(const f of state.figures.children){const p=board.get(f.name);if(p)dress(f,f.name===from?p.type:guise(fog,f.name,p.type))}
  state.kick()
  return ()=>{for(const f of state.figures.children){const p=board.get(f.name);if(p)dress(f,p.type)}state.kick()}
 },[board,fog,from,flipped])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||!banned)return
  const made=[]
  for(const f of state.figures.children){
   const p=board.get(f.name)
   if(p?.type!==banned||p.color!==owner)continue
   f.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.multiplyScalar(.32);m.material.metalness=0;Object.assign(m.material,{transparent:true,opacity:.62});made.push(m.material)}})
  }
  state.kick()
  return ()=>made.forEach(m=>m.dispose())
 },[board,banned,flipped])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  const trash=[]
  let block
  if(ice&&board.get(ice)){
   const [x,z]=coords(ice),tall={p:.95,n:1.35,b:1.4,r:1.2,q:1.4,k:1.65}[board.get(ice).type]
   const geo=new T.BoxGeometry(.84,tall,.84),mat=new T.MeshStandardMaterial({color:0xa6e6ff,transparent:true,opacity:.46,roughness:.08,metalness:.1,emissive:0x2f8fd0,emissiveIntensity:.35,depthWrite:false})
   const lines=new T.EdgesGeometry(geo),ink=new T.LineBasicMaterial({color:0xf2fdff,transparent:true,opacity:.9})
   block=new T.Group();block.add(new T.Mesh(geo,mat),new T.LineSegments(lines,ink));block.position.set(x,tall/2,z);block.rotation.y=.06
   trash.push(geo,mat,lines,ink);state.scene.add(block)
   if(!calm()){const t0=performance.now();block.scale.setScalar(.01);state.anims.push(now=>{const t=clamp((now-t0-(board===iced.current?700:0))/320);block.scale.setScalar(Math.max(.01,t<.7?t/.7*1.12:1.12-.12*(t-.7)/.3));return t<1})}
  }
  iced.current=board
  state.kick()
  return ()=>{if(block)state.scene.remove(block);trash.forEach(t=>t.dispose());state.kick()}
 },[board,ice])
 // The edge falls into nothing, square by square. What is about to fall glows.
 useEffect(()=>{
  const state=sceneRef.current;if(!state)return
  const now0=performance.now(),k=edge||0,size=8-2*k;let live=[]
  for(const t of state.tiles){
   const out=rim(t.name,k);if(!out){t.visible=true;t.position.y=-.05;t.rotation.set(0,0,0);t.userData.sunk=false;continue}
   if(t.userData.sunk)continue;t.userData.sunk=true
   if(calm()){t.visible=false;continue}
   live.push([t,Math.random()*650,(Math.random()-.5)*5,(Math.random()-.5)*5])
  }
  if(live.length&&performance.now()-now0<1&&state.settled){state.shake=.9;state.anims.push(now=>{let more=false;for(const [t,d,rx,rz] of live){const q=(now-now0-d)/900;if(q<1)more=true;else{t.visible=false;continue}if(q>0){t.position.y=-.05-q*q*13;t.rotation.set(q*rx,0,q*rz)}}return more||false})}else live.forEach(([t])=>{t.visible=false})
  state.settled=true;state.slabs.forEach((s,i)=>s.scale.set((size+[.5,.53,.38][i])/[8.5,8.53,8.38][i],1,(size+[.5,.53,.38][i])/[8.5,8.53,8.38][i]))
  if(!crack){state.kick();return}
  const group=new T.Group(),mat=new T.MeshBasicMaterial({color:0xff4a2c,transparent:true,opacity:.4,depthWrite:false}),geo=new T.PlaneGeometry(.98,.98)
  for(const t of state.tiles)if(rim(t.name,crack)&&!rim(t.name,k)){const m=new T.Mesh(geo,mat),[x,z]=coords(t.name);m.rotation.x=-Math.PI/2;m.position.set(x,.008,z);group.add(m)}
  const beat=now=>{mat.opacity=.42+.24*Math.sin(now/260)};state.scene.add(group);state.spin.add(beat);state.kick()
  return ()=>{state.spin.delete(beat);state.scene.remove(group);geo.dispose();mat.dispose();state.kick()}
 },[edge,crack])
 // Holes and gates lie flat on their squares and turn slowly.
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||!pits&&!gates)return
  const trash=[],group=new T.Group(),born=performance.now(),turns=[]
  const swirl=(colors,arms)=>{
   const c=document.createElement('canvas');c.width=c.height=256
   const g=c.getContext('2d');g.translate(128,128)
   for(let i=0;i<arms*26;i++){
    const arm=i%arms,t=Math.floor(i/arms)/26,a=arm/arms*Math.PI*2+t*5
    g.strokeStyle=colors[arm%colors.length];g.globalAlpha=.25+.75*(1-t);g.lineWidth=5+12*t;g.lineCap='round'
    g.beginPath();g.arc(0,0,20+t*100,a,a+.5);g.stroke()
   }
   const map=new T.CanvasTexture(c);trash.push(map);return map
  }
  const disc=(r,y,options,s)=>{
   const [x,z]=coords(s),geo=new T.CircleGeometry(r,48),mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,...options}),m=new T.Mesh(geo,mat)
   m.rotation.x=-Math.PI/2;m.position.set(x,y,z);trash.push(geo,mat);group.add(m);return m
  }
  const hoop=(r,w,color,s,y)=>{const [x,z]=coords(s),geo=new T.TorusGeometry(r,w,10,48),mat=new T.MeshBasicMaterial({color}),m=new T.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);trash.push(geo,mat);group.add(m);return m}
  const pop=m=>{const base=m.scale.clone();turns.push(now=>{const t=calm()?1:clamp((now-born)/450);m.scale.copy(base).multiplyScalar(Math.max(.01,t<.7?t/.7*1.15:1.15-.15*(t-.7)/.3))})}
  if(pits){
   const map=swirl(['#ff8ad8','#ffd39a','#8f5bff'],3)
   for(const s of pits.split(',')){
    pop(disc(.5,.012,{color:0x05020c,opacity:.97},s))
    const d=disc(.56,.02,{map},s);pop(d);turns.push(now=>{d.rotation.z=-now/520})
    const [x,z]=coords(s),geo=new T.SphereGeometry(.29,32,20),mat=new T.MeshBasicMaterial({color:0x020106}),ball=new T.Mesh(geo,mat)
    ball.position.set(x,.3,z);trash.push(geo,mat);group.add(ball);pop(ball)
    const ring=hoop(.46,.035,0xffc98a,s,.3);pop(ring);turns.push(now=>{ring.rotation.x=-Math.PI/2+.34;ring.rotation.y=Math.sin(now/900)*.3;ball.position.y=ring.position.y=.3+Math.sin(now/600)*.03})
   }
  }
  gates?.split('|').forEach(pair=>{const [a,b,side]=pair.split(',');[a,b].forEach((s,i)=>{
   const color=GATES[side[0]][i],map=swirl([color,'#ffffff'],2)
   pop(disc(.44,.012,{color:0x07061a,opacity:.92},s))
   const d=disc(.44,.02,{map,blending:T.AdditiveBlending},s);pop(d);turns.push(now=>{d.rotation.z=(i?1:-1)*now/420})
   pop(hoop(.44,.04,color,s,.03))
  })})
  const spin=now=>{for(const fn of turns)fn(now)}
  spin(calm()?born+1e4:born)
  state.scene.add(group);state.spin.add(spin);state.kick()
  return ()=>{state.spin.delete(spin);state.scene.remove(group);trash.forEach(t=>t.dispose());state.kick()}
 },[pits,gates])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||!armor||!board.get(armor))return
  const geo=new T.IcosahedronGeometry(.62,1),mat=new T.MeshStandardMaterial({color:0x9cc8ff,transparent:true,opacity:.24,roughness:.1,emissive:0x3f7fe0,emissiveIntensity:.5,depthWrite:false}),lines=new T.EdgesGeometry(geo),ink=new T.LineBasicMaterial({color:0xeaf4ff,transparent:true,opacity:.75}),dome=new T.Group()
  dome.add(new T.Mesh(geo,mat),new T.LineSegments(lines,ink));dome.scale.set(1,1.18,1)
  const place=now=>{const f=state.figures.children.find(v=>v.name===armor);if(f){dome.position.set(f.position.x,f.position.y+.6,f.position.z)}dome.rotation.y=now/1400;ink.opacity=.6+Math.sin(now/260)*.25}
  place(performance.now());state.scene.add(dome);state.spin.add(place);state.kick()
  return ()=>{state.spin.delete(place);state.scene.remove(dome);for(const t of [geo,mat,lines,ink])t.dispose();state.kick()}
 },[board,armor,flipped])
 // A bomb rides on the head of its piece. The last turn before it goes off it glows and throbs.
 const fuses=bombs?.map(b=>b.square+b.fuse).join()
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||!fuses)return
  const trash=[],keep=x=>{trash.push(x);return x},ball=keep(new T.SphereGeometry(.21,20,14)),cap=keep(new T.CylinderGeometry(.07,.08,.09,12)),cord=keep(new T.TorusGeometry(.1,.018,6,12,Math.PI*.8)),dot=keep(new T.SphereGeometry(.05,10,8)),tan=keep(new T.MeshStandardMaterial({color:0xc89b62,roughness:.9})),glow=keep(new T.MeshBasicMaterial({color:0xffd23f}))
  const rigs=bombs.map(b=>{
   const hot=b.fuse<2,skin=keep(new T.MeshStandardMaterial({color:hot?0x8a1a1a:0x211c33,roughness:.28,metalness:.35,emissive:hot?0xff2a12:0x000000,emissiveIntensity:.4})),rig=new T.Group(),lid=new T.Mesh(cap,skin),rope=new T.Mesh(cord,tan),spark=new T.Mesh(dot,glow)
   lid.position.y=.23;rope.position.set(.1,.27,0);spark.position.set(.17,.35,0);rig.add(new T.Mesh(ball,skin),lid,rope,spark);state.scene.add(rig)
   return {b,hot,rig,spark,skin}
  })
  const place=now=>{for(const {b,hot,rig,spark,skin} of rigs){const f=state.figures.children.find(v=>v.name===b.square);if(!f){const [gx,gz]=coords(b.square);rig.position.set(gx,.24,gz)}else rig.position.set(f.position.x,f.position.y+1.42+Math.sin(now/420)*.04,f.position.z);rig.rotation.y=now/900;spark.scale.setScalar(1+Math.sin(now/(hot?38:80))*.45);if(hot){skin.emissiveIntensity=.7+Math.sin(now/110)*.6;rig.scale.setScalar(1.12+Math.sin(now/110)*.1)}}}
  place(performance.now());state.spin.add(place);state.kick()
  return ()=>{state.spin.delete(place);for(const {rig} of rigs)state.scene.remove(rig);trash.forEach(t=>t.dispose());state.kick()}
 },[board,fuses,flipped])
 // Which of his own men are hollow, and which three the wheel picked.
 useEffect(()=>{
  const state=sceneRef.current;if(!state||!fakes&&!picks)return
  const trash=[],group=new T.Group()
  for(const s of fakes?fakes.split(','):[]){const f=state.figures.children.find(v=>v.name===s);f?.traverse(m=>{if(m.isMesh){m.material=m.material.clone();Object.assign(m.material,{transparent:true,opacity:.6});m.material.emissive.set(0xffc23a);m.material.emissiveIntensity=.4;trash.push(m.material)}})}
  for(const s of picks?picks.split(','):[]){const [x,z]=coords(s),geo=new T.TorusGeometry(.42,.035,10,44),mat=new T.MeshBasicMaterial({color:0xffd23f}),m=new T.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);trash.push(geo,mat);group.add(m)}
  state.scene.add(group);state.kick();return ()=>{state.scene.remove(group);trash.forEach(t=>t.dispose());state.kick()}
 },[board,fakes,picks,flipped])
 // The sides of the board, joined by two big gates.
 useEffect(()=>{
  const state=sceneRef.current;if(!state||!sides)return
  const half=5-sides,group=gateways(half+.25,half*2),born=performance.now(),turn=now=>{const t=calm()?1:clamp((now-born)/600);group.scale.set(1,Math.max(.02,smooth(t)),Math.max(.02,smooth(t)));group.userData.turn(now)}
  turn(born);state.scene.add(group);state.spin.add(turn);if(calm()){turn(born+700)}state.kick()
  return ()=>{state.spin.delete(turn);state.scene.remove(group);group.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});state.kick()}
 },[sides])
 // Rotten green, and a wall of real bricks.
 useEffect(()=>{
  const state=sceneRef.current;if(!state||!rot)return
  const trash=[];for(const s of rot.split(',')){const f=state.figures.children.find(v=>v.name===s);f?.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.lerp(new T.Color(0x4f9a2c),.78);m.material.emissive.set(0x2c6a12);m.material.emissiveIntensity=.55;m.material.roughness=.8;trash.push(m.material)}})}
  state.kick();return ()=>trash.forEach(t=>t.dispose())
 },[board,rot,flipped])
 useEffect(()=>{
  const state=sceneRef.current;if(!state||!bricks)return
  const group=masonry(bricks.split(',').map(s=>coords(s))),born=performance.now();group.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
  const rise=now=>{const t=calm()?1:clamp((now-born)/380);group.scale.y=Math.max(.02,smooth(t));return t<1};rise(born);state.anims.push(rise);state.scene.add(group);state.kick()
  return ()=>{state.scene.remove(group);group.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});state.kick()}
 },[bricks])
 useEffect(()=>{
  const state=sceneRef.current,pawn=state?.figures.children.find(f=>f.name===ghost)
  if(!pawn)return
  const made=[]
  pawn.traverse(m=>{if(m.isMesh){m.material=m.material.clone();Object.assign(m.material,{transparent:true,opacity:.34,depthWrite:false});m.material.emissive.set(0x8fa4ff);m.material.emissiveIntensity=.5;m.castShadow=false;made.push(m.material)}})
  state.kick()
  return ()=>made.forEach(m=>m.dispose())
 },[board,ghost,flipped])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state||!loser||gone!=null)return
  const king=state.figures.children.find(f=>f.name===board.board().flat().find(p=>p?.type==='k'&&p.color===loser)?.square)
  if(!king)return
  const start=performance.now()+(calm()?0:lead+TRAVEL+250)
  king.userData.busy=true
  state.anims.push(now=>{
   const t=clamp((now-start)/900),k=t*t
   king.rotation.z=-1.5*(t<.85?k/.7225:1-Math.sin((t-.85)/.15*Math.PI)*.06);king.position.y=.3*Math.min(1,k*1.4)
   if(t===1){state.shake=.2;return false}
  })
  state.kick()
 },[loser])
 // The king is taken over by a scene of its own.
 useEffect(()=>{const state=sceneRef.current;if(!state||!gone)return;const king=state.figures.children.find(f=>f.name===gone);if(king){king.visible=false;state.kick()}},[gone,board])
 return <canvas className="arcCanvas" aria-label="3D chessboard" ref={ref}/>
}
