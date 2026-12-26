import {has} from './cards.mjs'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {across,gateways,masonry,sculpt} from './Table'
import {shore,ALL,xy,depth,SIDES} from './trio.mjs'
import {calm} from './spells'
import {lite,sharp} from './lite'
import {TINT} from './tint'
const PAINT={r:0xc9303f,b:0x2f7fdc,g:0x2c9d58,y:0xe0a81c},SPIN={r:0,y:Math.PI,b:-Math.PI/2,g:Math.PI/2},SLIDE=520
const place=s=>{const [x,y]=xy(s);return [x-6.5,(SIDES.length===4?6.5:5)-y]}
const ease=t=>t*t*(3-2*t),clamp=t=>Math.max(0,Math.min(1,t))
// The T in three dimensions, seen from the chair of whoever is looking.
export default function TrioTable({v,side,from,moves,ready,lead,tap,api,lens,fallback,hue,landed,flip,picks}){
 const ref=useRef(),st=useRef(),live=useRef({});Object.assign(live.current,{tap,landed})
 useEffect(()=>{
  const canvas=ref.current;let renderer
  try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{fallback();return}
  canvas.addEventListener('webglcontextlost',fallback)
  renderer.setPixelRatio(sharp(1.75));renderer.shadowMap.enabled=!lite();renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,90),men=new T.Group(),marks=new T.Group(),mat=(color,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.36})
  scene.add(men,marks,new T.HemisphereLight(0xfff4fc,0x9673b0,1.7))
  const angle=SPIN[side]+(flip?Math.PI:0),turn=new T.Vector3(0,1,0),sun=new T.DirectionalLight(0xffedcf,2.4)
  sun.position.set(-6,14,5).applyAxisAngle(turn,angle);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;scene.add(sun)
  const rim=new T.DirectionalLight(0x99dfff,2.2);rim.position.set(3,4,-8).applyAxisAngle(turn,angle);scene.add(rim)
  const gold=mat(0xffbf55,.48),frame=mat(0x6c3544),base=mat(0x2a1833),tile=new T.BoxGeometry(.997,.1,.997),tiles=[]
  for(const [w,d,x,z] of SIDES.length===4?[[14,8,0,0],[8,14,0,0]]:[[14,8,0,-1.5],[8,3.02,0,4]])for(const [grow,h,y,m] of [[.5,.32,-.29,base],[.53,.055,-.165,gold],[.38,.11,-.09,frame]]){const b=new T.Mesh(new T.BoxGeometry(w+grow,h,d+grow),m);b.position.set(x,y,z);b.receiveShadow=true;scene.add(b)}
  for(const s of ALL){
   const [x,z]=place(s),[f,r]=xy(s),dark=(f+r)%2===0,c=new T.Color(dark?0x6b4660:0xecc8a4),mine=SIDES.find(p=>depth(p,s)<4&&(p!=='r'||r<3)&&(p!=='y'||r>10))
   if(mine)c.lerp(new T.Color(PAINT[mine]),dark?.2:.13)
   const m=new T.Mesh(tile,mat(0xffffff));m.material.color.copy(c);m.userData.base=c;m.position.set(x,-.05,z);m.receiveShadow=true;m.name=s;scene.add(m);tiles.push(m)
  }
  const models={};for(const c of SIDES){const skin=mat(c==='r'&&TINT.r==='#c86bff'?0x4a1a78:PAINT[c]);for(const t of 'rnbqkp'){const g=new T.Group();g.add(sculpt(t,true,skin,gold));g.rotation.y=SPIN[c];models[c+t]=g}}
  const state=st.current={men,marks,tiles,scene,models,at:new Map(),anims:[],frame:0,seen:null,board:null}
  const home=new T.Vector3(),look=new T.Vector3(0,0,0)
  // Looking closer is cutting a smaller window out of the same picture, so it stays sharp.
  function focus(p){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;if(!p||p.z===1)camera.clearViewOffset();else camera.setViewOffset(w,h,-p.x/p.z,-p.y/p.z,w/p.z,h/p.z);state.kick()}
  function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
   camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix();const wide=innerWidth>1000?Math.min(.95,.62*innerWidth/w):.95;renderer.setSize(w,h,false)
   for(let d=11;d<60;d+=.4){
    home.set(0,d*.8,d*.66).applyAxisAngle(turn,angle);camera.position.copy(home);camera.lookAt(look);camera.updateMatrixWorld()
    if(tiles.every(m=>{const p=new T.Vector3(m.position.x,.6,m.position.z).project(camera);return Math.abs(p.x)<wide&&p.y<.95&&p.y>-.84}))break
   }
   focus(lens?.current)
  }
  function tick(now){
   state.frame=0
   const run=state.anims;state.anims=[];const kept=run.filter(f=>f(now)!==false);state.anims=[...kept,...state.anims]
   let more=state.anims.length>0
   marks.children.forEach((m,i)=>{if(m.userData.beat){const k=1+Math.sin(now/210+i)*.08;m.scale.set(k,k,1);if(!calm())more=true}})
   for(const m of men.children)if(!m.userData.busy){const goal=m.userData.up?.22+(calm()?0:Math.sin(now/260+m.position.x)*.05):0;m.position.y+=(goal-m.position.y)*.2;if(m.userData.up||Math.abs(goal-m.position.y)>.004)more=true}
   renderer.render(scene,camera);if(more)state.kick()
  }
  state.kick=()=>{if(!state.frame)state.frame=requestAnimationFrame(tick)}
  const resize=new ResizeObserver(fit);resize.observe(canvas)
  const ray=new T.Raycaster()
  const at=(x,y)=>{const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)*2/r.width-1,1-(y-r.top)*2/r.height),camera);const hit=ray.intersectObjects([...tiles,...men.children],true)[0];let o=hit?.object;while(o&&!o.name)o=o.parent;return o?.name||null}
  // A fist on the table: everybody jumps, the nearest first.
  const wave=(x=0,z=0)=>{
   if(calm())return
   const t0=performance.now(),all=men.children.filter(m=>!m.userData.busy).map(m=>{m.userData.busy=true;return [m,Math.hypot(m.position.x-x,m.position.z-z)]})
   state.anims.push(now=>{let more=false;for(const [m,d] of all){const k=(now-t0-d*70)/440;if(k<1)more=true;m.position.y=k>0&&k<1?Math.sin(k*Math.PI)*Math.max(.25,1.3-d*.07):0}if(!more)all.forEach(([m])=>m.userData.busy=false);return more});state.kick()
  }
  const shrink=s=>{const f=state.at.get(s);if(!f||calm())return;const t0=performance.now();state.anims.push(now=>{const t=Math.min(1,(now-t0)/900),k=t<.74?1.25-t/.74*1.1+Math.sin(t*34)*.09*(1-t):t<.9?.15+(t-.74)/.16*1.1:1.25-(t-.9)/.1*.25;f.scale.setScalar(Math.max(.08,t===1?1:k));return t<1});state.kick()}
  const lurch=(l,wait)=>{const f=state.at.get(l.to),up=l.rise&&state.at.get(l.rise.square);if(!f)return;const [ax,az]=place(l.from),[bx,bz]=place(l.to),t0=performance.now()+wait;let go=false
   const old=f.name;state.anims.push(now=>{const g=state.at.get(l.to),u=l.rise&&state.at.get(l.rise.square);if(!g)return false;const t=clamp((now-t0)/720),k=ease(t),r=clamp((now-t0-820)/520);g.userData.busy=true;g.position.set(ax+(bx-ax)*k,Math.abs(Math.sin(t*Math.PI*4))*.09,az+(bz-az)*k);g.rotation.z=Math.sin(t*Math.PI*4)*.24;if(u)u.scale.setScalar(Math.max(.02,r));if(t<1||u&&r<1)return true;g.userData.busy=false;g.rotation.z=0;return false});state.kick()}
  api.current={lurch,shrink,at,wave,lens:focus,locate:(s,h=.2)=>{const r=canvas.getBoundingClientRect(),[x,z]=place(s),p=d=>new T.Vector3(x+Math.cos(angle)*d,h,z-Math.sin(angle)*d).project(camera),c=p(0);return {x:r.left+(c.x+1)*r.width/2,y:r.top+(1-c.y)*r.height/2,size:Math.abs(p(.5).x-p(-.5).x)*r.width/2}}}
  const click=e=>{const s=at(e.clientX,e.clientY);if(s)live.current.tap(s)}
  canvas.addEventListener('click',click)
  return ()=>{canvas.removeEventListener('webglcontextlost',fallback);canvas.removeEventListener('click',click);cancelAnimationFrame(state.frame);state.kick=()=>{};resize.disconnect();api.current=null;men.clear();for(const o of [scene,...Object.values(models)])o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer.dispose()}
 },[side,flip])
 // Sets every piece down where it belongs.
 function sync(board){
  const s=st.current;s.men.clear();s.at.clear()
  for(const q in board){const m=s.models[board[q]].clone(),[x,z]=place(q);m.position.set(x,0,z);m.name=q;s.men.add(m);s.at.set(q,m)}
 }
 useEffect(()=>{
  const s=st.current;if(!s)return
  const {last,board}=v,key=JSON.stringify(board);if(s.key===key){s.kick();return}
  s.key=key
  const fresh=last&&s.seen!==null&&last.n>s.seen,old=s.board;s.seen=last?.n??0;s.board=board
  s.anims=[];if(old)sync(old)
  const walk=fresh&&old&&!calm()?[[last.from,last.exit||last.to]]:[]
  if(walk.length&&last.swap)walk.push([last.to,last.from]);if(walk.length&&last.rook)walk.push([last.rook.from,last.rook.to])
  if(!walk.length||!s.at.get(last.from)){sync(board);if(fresh)live.current.landed?.(last);dress();s.kick();return}
  const begin=performance.now()+lead,high=last.mask==='n'||last.piece?.[1]==='n'||last.swap?1.4:last.yeet?3:last.ids?.length?.9:.12
  walk.forEach(([a,b],i)=>{
   const m=s.at.get(a);if(!m)return
   const [x,z]=place(a),[tx,tz]=place(last.back?last.to:b);m.userData.busy=true;let hit=false
   s.anims.push(now=>{
    const t=(now-begin)/SLIDE;if(t<0)return
    const k=ease(clamp(t));if(last.seam&&!i&&t<1){const [px,size]=across(x,tx,last.seam,k,7-(v.edge||0));m.position.set(px,Math.sin(clamp(t)*Math.PI)*high,z+(tz-z)*k);m.scale.setScalar(size);return}m.scale.setScalar(1);m.position.set(x+(tx-x)*k,Math.sin(clamp(t)*Math.PI)*high,z+(tz-z)*k)
    if(t>=1&&!hit){hit=true;if(!i)live.current.landed?.(last);if(last.back){const q=s.at.get(last.victim||last.to);if(q&&q!==m)s.men.remove(q)}else{if(!i){sync(board);dress();return false}return false}}
    if(last.back&&t>=1){const r=ease(clamp(t-1));m.position.set(tx+(x-tx)*r,Math.sin(clamp(t-1)*Math.PI)*1.3,tz+(z-tz)*r);m.rotation.y=SPIN[last.color]+r*Math.PI*6;if(t>=2){sync(board);dress();return false}}
   })
  })
  s.kick()
 },[v])
 // Everything that lies on the board: where he may go, what is frozen, dug or joined.
 function dress(){
  const s=st.current;if(!s)return
  s.marks.clear();s.marks.children.length=0
  const p=live.current.props,flat=(q,geo,color,o=.9,y=.012,beat)=>{const [x,z]=place(q),m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.userData.beat=beat;s.marks.add(m);return m}
  const dot=new T.CircleGeometry(.17,28),halo=new T.RingGeometry(.37,.45,40),ring=new T.RingGeometry(.3,.46,40),pit=new T.CircleGeometry(.45,40)
  const goals=new Set(p.from?p.moves.filter(m=>m.from===p.from).map(m=>m.to):[]),checked=new Set((p.v.check||[]).flatMap(c=>Object.keys(p.v.board).filter(q=>p.v.board[q]===c+'k')))
  for(const t of s.tiles){
   t.material.color.copy(t.userData.base)
   if(p.v.last&&[p.v.last.from,p.v.last.exit||p.v.last.to].includes(t.name))t.material.color.lerp(new T.Color(0xffc34a),.42)
   if(p.ready.has(t.name)&&!p.from)t.material.color.lerp(new T.Color(p.hue),.5)
   if(t.name===p.from)t.material.color.lerp(new T.Color(p.hue),.65)
   if(checked.has(t.name))t.material.color.lerp(new T.Color(0xff1f4f),.65)
  }
  for(const q of goals)flat(q,p.v.board[q]?halo:dot,p.v.board[q]?0xff5470:p.hue,.95,.014,true)
  for(const t of s.tiles)t.visible=!(p.v.holes||[]).some(h=>h.edge&&h.square===t.name);if(p.v.crack)for(const t of s.tiles)if(t.visible&&shore(t.name)<=p.v.crack)t.material.color.lerp(new T.Color(0xff3a1c),.5)
  for(const h of p.v.holes||[]){if(h.edge){flat(h.square,s.gap??=new T.PlaneGeometry(1.03,1.03),0x07040f,1,-.02);continue}if(h.wall){s.marks.add(masonry([place(h.square)]));continue}flat(h.square,pit,0x050208,1);flat(h.square,ring,0x8d4bff,.9,.016)}
  for(const g of p.v.portals||[])g.squares.forEach((q,i)=>flat(q,ring,(g.inf?[0xffd45c,0xff8a3d]:[0x5cc8ff,0xffa03c])[i],.95,.016))
  for(const i of p.v.ice||[]){const [x,z]=place(i.square),m=new T.Mesh(new T.BoxGeometry(.86,1.25,.86),new T.MeshStandardMaterial({color:0x9fe6ff,transparent:true,opacity:.42,roughness:.1}));m.position.set(x,.62,z);s.marks.add(m)}
  for(const q of p.picks||[])flat(q,halo,0xffd23f,1,.018)
  // A bomb sits on the head of whoever carries it, or on the bare square.
  for(const b of p.v.bombs||[]){const [x,z]=place(b.square),g=new T.Group(),hot=b.fuse<2,ball=new T.Mesh(new T.SphereGeometry(.2,18,12),new T.MeshStandardMaterial({color:hot?0x8a1a1a:0x211c33,roughness:.3,emissive:hot?0xff2a12:0,emissiveIntensity:.4})),spark=new T.Mesh(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:0xffd23f}));spark.position.set(.1,.27,0);g.add(ball,spark);g.position.set(x,p.v.board[b.square]?1.5:.22,z);s.marks.add(g)}
  for(const i of p.v.armor||[])flat(i.square,ring,0xffd23f,1,.02,true)
  for(const z of p.v.zombies||[])s.at.get(z.square)?.traverse(o=>{if(o.isMesh&&!o.userData.rot){o.userData.rot=true;o.material=o.material.clone();o.material.color.lerp(new T.Color(0x4f9a2c),.72);o.material.emissive.set(0x2c6a12);o.material.emissiveIntensity=.5}})
  for(const [q,m] of s.at){m.userData.up=q===p.from;const g=[...(p.v.ghosts||[]),...(p.v.decoys||[])].some(h=>h.square===q);if(g)m.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.4}})}
 }
 const joined=has(v.mod,2)?7-(v.edge||0):0
 useEffect(()=>{const s=st.current;if(!s||!joined)return;const g=gateways(joined+.25,8-(7-joined)*2,-1.5+(SIDES.length===4?1.5:0));s.scene.add(g);g.userData.turn(performance.now());s.kick();return ()=>{s.scene.remove(g);g.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});s.kick()}},[joined])
 live.current.props={v,from,moves,ready,hue,picks}
 useEffect(()=>{if(st.current&&!st.current.anims.length)dress();st.current?.kick()},[v,from,moves,ready,hue,picks?.join()])
 return <canvas className="triCanvas" ref={ref} aria-hidden="true"/>
}
