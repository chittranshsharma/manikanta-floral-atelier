import * as T from 'three'
import {hues,type Mix} from './data'

const {PI,sin,cos,pow,sqrt}=Math, tau=2*PI
const V=T.Vector3
const layers=[[10,11,12,13,13,12,11,9],[18,19,18,17,15,14,12,11,10],[9,6]]

// Both poses are sampled on one surface. Only the interpolation factor changes during bloom.
function corolla(kind:number){
 const p:number[]=[],q:number[]=[],uv:number[]=[],idx:number[]=[],shade:number[]=[]
 const rings=layers[kind],dahlia=kind===1,cosmos=kind===2
 let seed=135
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const nu=dahlia?10:18,nv=cosmos?20:15
 rings.forEach((n,r)=>{
  const depth=r/(rings.length-1)
  for(let j=0;j<n;j++){
   const head=p.length/3,angle=tau*(j+.48*r)/n+r*.39+.11*rnd(),phase=tau*rnd()
   const size=.94+.11*rnd(),light=.79+.21*rnd()
   for(let b=0;b<=nv;b++){
    const t=b/nv
    for(let a=0;a<=nu;a++){
     const s=a/nu*2-1
     const petal=sin((.04+.945*t)*PI)
     const lobe=cosmos?.042*cos(9*s):.012*sin(s*10+phase)+.009*cos(14*s)
     const lip=(1-.095*s*s+(dahlia?-.16*s*s:lobe))*size
     const breadth=(cosmos?.435:dahlia?.236:.48)*(1-.56*depth)
     const w=s*breadth*pow(petal,dahlia?.86:.34)*(.55+.59*t)
     const len=(1-depth*(cosmos?.22:.68))*lip
     const rib=s*s*(dahlia?.20:.125)*petal+.012*sin(14*s+5*t+phase)*t*t
     const lean=cosmos?-.24+.42*depth:-.30+depth*1.87
     const tilt=lean+.18*sin(phase)+.18*t
     const openRadius=(.105+(.10-.11*depth)*sin(t*PI)+t*len*cos(tilt))
     const openZ=depth*.40+(cosmos?.13:.31)*t+t*len*sin(tilt)+rib-.11*sin(t*PI)+.064*sin(phase+3*s)*t*t
     const closedRadius=.055+.185*sin(PI*t)+(.235-.18*depth)*t
     const closedZ=depth*.24+t*(.92-.1*depth)*lip+rib
     for(const closed of [false,true]){
      const rr=closed?closedRadius:openRadius
      const side=w*(closed?.54:1)
      const spin=angle+t*(closed?.44:.16)+s*(dahlia?.04:.16)*petal
      ;(closed?q:p).push(rr*cos(spin)-side*sin(spin),rr*sin(spin)+side*cos(spin),closed?closedZ:openZ)
     }
     uv.push(a/nu,t);shade.push(light,depth,phase)
     if(a<nu&&b<nv){
      const m=head+b*(nu+1)+a
      idx.push(m,m+nu+1,m+1,m+1,m+nu+1,m+nu+2)
     }
    }
   }
  }
 })
 const g=new T.BufferGeometry(),closed=new T.BufferGeometry()
 for(const [geom,data] of [[g,p],[closed,q]] as const){
  geom.setAttribute('position',new T.Float32BufferAttribute(data,3));geom.setIndex(idx);geom.computeVertexNormals()
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('variation',new T.Float32BufferAttribute(shade,3))
 g.setAttribute('folded',closed.getAttribute('position'));g.setAttribute('foldNormal',closed.getAttribute('normal'))
 closed.dispose()
 return g
}
function silk(){
 return new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{tone:{value:new T.Color('#ffa8b4')},amount:{value:.8}},
  vertexShader:`
  uniform float amount;
  attribute vec3 folded, foldNormal, variation;
  varying vec3 vN,vData,vEye;
  varying vec2 st;
  void main(){
    vec3 p=mix(folded,position,amount);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    vN=normalMatrix*mix(foldNormal,normal,amount);
    vData=variation;st=uv;vEye=-mv.xyz;
    gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`
  uniform vec3 tone;
  varying vec3 vN,vData,vEye;
  varying vec2 st;
  void main(){
    vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
    vec3 L=normalize(vec3(-.56,.8,.48));
    float t=st.y,x=st.x-.5;
    float fibres=(x+.014*sin(x*15.+t*4.+vData.z)+.015*sin(3.*t))*183.;
    float grain=.013*sin(fibres*2.)+.012*cos(4.3*fibres)+.042*sin(fibres*.4);
    float ridge=pow(abs(x)*2.,6.);
    float edge=pow(t,5.)+.42*ridge;
    float lit=.6+.4*dot(n,L);
   float ambient=mix(.12,1.,pow(t,1.22))*vData.x;
    vec3 low=tone*vec3(.54,.21,.24);
    vec3 albedo=mix(low,tone,smoothstep(.0,.92,t));
    albedo=mix(albedo,vec3(1.,.86,.74),edge*.28);
    float glint=pow(max(0.,dot(n,normalize(L+normalize(vEye)))),10.);
    vec3 c=albedo*(ambient*(.37+lit+grain)+.08)+tone*vec3(.055,.012,.012);
    c+=vec3(1.,.92,.84)*(.095*glint+.085*edge)*ambient;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 })
}
function leaf(){
 const p=[],ix=[],cols=[]
 for(let j=0;j<=24;j++){
  const t=j/24
  for(let i=-3;i<=3;i++){
   const x=i/3,unit=pow(sin(t*PI),.78)
   p.push(.17*unit*x,t,.24*sin(t*3.6)+.1*unit*Math.abs(x))
   const val=i===0?.24:.11+.05*sin(j*.8)
   cols.push(val*.61,val,.028)
   if(j<24&&i<3){const a=j*7+i+3;ix.push(a,a+1,a+7,a+1,a+8,a+7)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
export function garden(canvas:HTMLCanvasElement){
 const engine=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2.2,-2.2,.1,40),bouquet=new T.Group()
 camera.position.set(0,0,9)
 const lamp=new T.DirectionalLight(0xffe9c1,2.55)
 lamp.position.set(-2,4,5)
 scene.add(bouquet,lamp,new T.HemisphereLight(0xffecdd,0x62102c,1.32))
 const shapes=new Map<number,T.BufferGeometry>()
 const green=new T.MeshStandardMaterial({color:'#6c8134',roughness:.72})
 const foil=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.52})
 const amber=new T.MeshStandardMaterial({color:'#ffb53c',roughness:.75})
 const kernel=new T.SphereGeometry(1,8,6),blade=leaf()
 const materials=[silk(),silk(),silk(),silk(),silk()]
 const targets=materials.map(()=>new T.Color())
 const centres:T.InstancedMesh[]=[]
 const flowers:T.Mesh[]=[]
 const stems:T.Mesh[]=[]
 let lastKind=-1,lastCount=-1,goal=.9,bloom=.05,angle=0,current=-.26,tilt=0,raf=0,visible=false,disposed=false
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const studios=[
  [0,0,0,1.36,.24,-.21],
  [-.68,.37,.13,1.06,-.4,-.28],[.9,-.61,-.14,.93,.42,.08],
  [-.78,.32,.08,1.03,-.38,-.32],[.96,.73,-.54,.89,.36,-.57],[.57,-.75,.43,.78,.44,.25],
  [-.76,.45,0,.93,-.47,-.42],[.85,.68,-.12,.87,.35,-.36],[.20,-.62,.61,.78,.12,.15],[1.55,-.59,-.32,.61,.87,.1],
  [-.86,.41,.1,.89,-.48,-.44],[.95,.72,-.22,.85,.56,-.52],[.19,-.43,.68,.88,.07,.23],[1.52,-.64,-.39,.65,.85,.12],[-1.44,-.75,-.7,.58,-.93,.12]
 ]
 function structure(kind:number,count:number){
  const species=(i:number)=>kind===3?[0,1,2,2,1][i]:kind
  bouquet.clear();flowers.length=0
  stems.splice(0).forEach(m=>m.geometry.dispose())
  centres.splice(0).forEach(m=>m.dispose())
  const start=(count-1)*count/2
  studios.slice(start,start+count).forEach(([x,y,z,size,az,el],i)=>{
   const tube=new T.CubicBezierCurve3(new V(-.68+i*.12,-3.1,-.76),new V(x*.43,-1.58,-.82),new V(x-az*.94,y-.64,z-.68),new V(x,y,z+.08))
   const stem=new T.Mesh(new T.TubeGeometry(tube,36,.022*size,9,false),green)
   stems.push(stem);bouquet.add(stem)
   for(let j=0;j<3;j++){
    const leafMesh=new T.Mesh(blade,foil)
    leafMesh.position.copy(tube.getPoint(.42+j*.15));leafMesh.rotation.set(.15+.25*j,1.4*j,(i%2?-1:1)*(j%2?.89:-1.02))
    leafMesh.scale.setScalar((.95+j*.1)*size)
    bouquet.add(leafMesh)
   }
   const head=new T.Group()
   head.position.set(x,y,z);head.rotation.set(el,az,i*2.164)
   head.scale.setScalar(size)
   const variety=species(i)
   if(!shapes.has(variety))shapes.set(variety,corolla(variety))
   const petals=new T.Mesh(shapes.get(variety)!,materials[i])
   petals.userData.variety=variety
   flowers.push(petals);head.add(petals)
   const middle=new T.InstancedMesh(kernel,amber,100),temp=new T.Object3D()
   for(let s=0;s<100;s++){
     const r=.197*sqrt(s/100),theta=s*2.4
     temp.position.set(r*cos(theta),r*sin(theta),.12-.051*(s/100)+.008*sin(s*19))
     temp.scale.set(.018,.018,.044);temp.rotation.set(0,.21,theta)
     temp.updateMatrix();middle.setMatrixAt(s,temp.matrix)
   }
   centres.push(middle);head.add(middle);bouquet.add(head)
  })
  lastKind=kind;lastCount=count
 }
 function render(){
  raf=0
  if(disposed||!visible||document.hidden)return
  const rate=still.matches?1:.135
  current+=(angle-current)*rate;bloom+=(goal-bloom)*rate
  bouquet.rotation.y=current;bouquet.rotation.x=tilt
  let dirty=Math.abs(angle-current)+Math.abs(bloom-goal)>.001
  flowers.forEach((_,i)=>{
   const u=materials[i].uniforms
   u.amount.value=Math.min(1,bloom*(i===1?.89:1))
   const tone=u.tone.value as T.Color
   tone.lerp(targets[i],rate)
   if(Math.abs(tone.r-targets[i].r)+Math.abs(tone.g-targets[i].g)+Math.abs(tone.b-targets[i].b)>.002)dirty=true
   const isCosmos=flowers[i].userData.variety===2
   centres[i].position.z=isCosmos?.16:.40
   centres[i].scale.setScalar((isCosmos?1.25:.66)*bloom)
  })
  engine.render(scene,camera)
  if(dirty)request()
 }
 function request(){if(!disposed&&!raf&&visible)raf=requestAnimationFrame(render)}
 function refresh(mix:Mix){
  if(mix.species!==lastKind||mix.count!==lastCount){
   if(mix.species!==lastKind)bloom=.1
   structure(mix.species,mix.count)
  }
  goal=mix.bloom/100
  targets.forEach((c,i)=>{
   c.set(hues[mix.colour])
   if(i%3===1)c.multiply(new T.Color(.69,.13,.23))
   if(i%3===2)c.lerp(new T.Color('#fff0dd'),.52)
  })
  request()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  engine.setPixelRatio(Math.min(1.65,devicePixelRatio||1,1850/w))
  engine.setSize(w,h,false)
  const rh=Math.max(2.05,2.50*h/w)
  camera.left=-rh*w/h;camera.right=-camera.left;camera.top=rh;camera.bottom=-rh;camera.updateProjectionMatrix();request()
 }
 let dragging=false,origin=0,rotation=0,top=0
 canvas.onpointerdown=e=>{dragging=true;origin=e.clientX;top=e.clientY;rotation=angle;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(dragging){angle=rotation+(e.clientX-origin)*.012;tilt=T.MathUtils.clamp((e.clientY-top)*.004,-.31,.31);request()}}
 canvas.onlostpointercapture=()=>{dragging=false;tilt=0;request()}
 canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angle+=e.key==='ArrowLeft'?-.4:.4;e.preventDefault();request()}}
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()})
 observer.observe(canvas)
 const resizer=new ResizeObserver(resize)
 resizer.observe(canvas)
 document.addEventListener('visibilitychange',request)
 return {refresh,dispose(){
   disposed=true;cancelAnimationFrame(raf);resizer.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',request)
   shapes.forEach(g=>g.dispose());stems.forEach(m=>m.geometry.dispose());centres.forEach(m=>m.dispose())
   ;[green,foil,amber,kernel,blade,...materials].forEach(x=>x.dispose());engine.dispose()
 }}
}
