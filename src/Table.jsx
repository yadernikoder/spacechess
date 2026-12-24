import {useEffect,useRef} from 'react'
import * as T from 'three'
import {SQUARES} from '../chess.js'

function sculpt(type,white,body,gold){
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
 return group
}
const coords=s=>[s.charCodeAt(0)-100.5,4.5-Number(s[1])]
export function Table({board,flipped,from,moves,active,last,tap,disabled,fallback}){
 const ref=useRef(),sceneRef=useRef(),handler=useRef()
 handler.current=s=>{if(!disabled)tap(s)}
 useEffect(()=>{
  const canvas=ref.current
  let renderer
  try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{fallback();return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,60)
  const material=(color,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.35})
  const gold=material(0xffbf55,.48),ivory=material(0xffedd5),onyx=material(0x40204e)
  const tiles=[],models={},figures=new T.Group()
  scene.add(figures,new T.HemisphereLight(0xfff4fc,0x9673b0,1.6))
  const sun=new T.DirectionalLight(0xffedcf,2.4)
  sun.position.set(-5,10,4);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018
  const rim=new T.DirectionalLight(0x99dfff,2.6)
  rim.position.set(3,3,-6);scene.add(sun,rim)
  function box(size,h,y,mat,x=0,z=0){
   const m=new T.Mesh(new T.BoxGeometry(size,h,size),mat)
   m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m
  }
  box(8.5,.32,-.29,material(0x2a1833))
  box(8.53,.055,-.165,gold);box(8.38,.11,-.09,material(0x6c3544))
  for(const s of SQUARES){
   const [x,z]=coords(s),tile=box(.997,.1,-.05,material(0xffffff),x,z)
   tile.name=s;tiles.push(tile)
  }
  for(const color of ['w','b'])for(const type of 'rnbqkp')
   models[color+type]=sculpt(type,color==='w',color==='w'?ivory:onyx,gold)
  const render=()=>renderer.render(scene,camera)
  const state=sceneRef.current={tiles,figures,models,camera,render,frame:0}
  const resize=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   camera.aspect=w/h;camera.updateProjectionMatrix()
   renderer.setSize(w,h,false);render()
  })
  resize.observe(canvas)
  const ray=new T.Raycaster()
  function click(e){
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
   const hit=ray.intersectObjects([...tiles,...figures.children],true)[0]
   if(hit)handler.current(hit.object.name||hit.object.parent.name)
  }
  canvas.addEventListener('click',click)
  return ()=>{
   cancelAnimationFrame(state.frame);resize.disconnect();canvas.removeEventListener('click',click)
   figures.clear()
   for(const obj of [scene,...Object.values(models)])obj.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   renderer.dispose()
  }
 },[])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  const {camera,figures,models,render}=state
  camera.position.set(0,11.2,flipped?-9.2:9.2);camera.lookAt(0,.1,flipped?-.5:.5)
  figures.clear()
  let mover
  for(const s of SQUARES){
   const piece=board.get(s)
   if(!piece)continue
   const [x,z]=coords(s),obj=models[piece.color+piece.type].clone()
   obj.name=s;obj.position.set(x,0,z);figures.add(obj)
   if(last?.to===s)mover=obj
  }
  if(mover&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const [x,z]=coords(last.from),to=mover.position.clone(),start=performance.now()
   function frame(now){
    const t=Math.min(1,(now-start)/440),u=t*t*(3-2*t)
    mover.position.set(x+(to.x-x)*u,Math.sin(t*Math.PI)*1.15,z+(to.z-z)*u)
    render()
    if(t<1)state.frame=requestAnimationFrame(frame)
   }
   state.frame=requestAnimationFrame(frame)
  }
  render()
  return ()=>cancelAnimationFrame(state.frame)
 },[board,flipped,last])
 useEffect(()=>{
  const state=sceneRef.current
  if(!state)return
  state.tiles.forEach((tile,i)=>{
   const s=tile.name,p=board.get(s)
   const target=moves.some(m=>m.from===from&&m.to===s)
   const ready=active&&!from&&moves.some(m=>m.from===s)
   tile.material.color.set(p?.type==='k'&&p.color===board.turn()&&board.inCheck()?0xf03d62:
    target?0x1fe5bf:ready||from===s?0xffcb4b:last&&[last.from,last.to].includes(s)?0xc68055:
    (i+(i>>3))%2?0x68415d:0xe8bc9b)
  })
  state.render()
 },[board,active,from,moves,last])
 return <canvas className="arcCanvas" aria-label="3D chessboard" ref={ref}/>
}
