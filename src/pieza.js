import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,Shape,Path,ExtrudeGeometry,CylinderGeometry,PlaneGeometry,BufferGeometry,Float32BufferAttribute,LineSegments,LineBasicMaterial,LineDashedMaterial,HemisphereLight,DirectionalLight,Plane,Vector3,FrontSide,BackSide,Color,PCFSoftShadowMap,SRGBColorSpace,ACESFilmicToneMapping,Sprite,SpriteMaterial,CanvasTexture} from 'three';
const box=document.getElementById('visor');
function ini(){
const r=new WebGLRenderer({antialias:true,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=SRGBColorSpace;r.toneMapping=ACESFilmicToneMapping;r.toneMappingExposure=1.15;
r.localClippingEnabled=true;r.shadowMap.enabled=true;r.shadowMap.type=PCFSoftShadowMap;
const c=r.domElement;c.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
const s=new Scene(),cam=new PerspectiveCamera(30,1,10,3000);
s.add(new HemisphereLight(0xffffff,0x35504a,1.5));
const k=new DirectionalLight(0xffffff,3.2);k.position.set(180,330,240);k.castShadow=true;k.shadow.mapSize.set(2048,2048);
Object.assign(k.shadow.camera,{left:-190,right:190,top:190,bottom:-190,near:50,far:800});k.shadow.bias=-.0006;k.shadow.normalBias=.8;s.add(k);
const f=new DirectionalLight(0xbfe0ff,1);f.position.set(-250,120,-160);s.add(f);
const g=new Group();s.add(g);
// cama y volumen de 256 mm
const H=128;
const cama=new Mesh(new PlaneGeometry(256,256),new MeshStandardMaterial({color:0x2b3937,roughness:.95}));cama.rotation.x=-Math.PI/2;cama.position.y=-.4;cama.receiveShadow=true;g.add(cama);
const ln=(p,m)=>{const b=new BufferGeometry();b.setAttribute('position',new Float32BufferAttribute(p,3));const l=new LineSegments(b,m);if(m.isLineDashedMaterial)l.computeLineDistances();g.add(l)};
let p=[];for(let i=-96;i<=96;i+=32)p.push(-H,0,i,H,0,i,i,0,-H,i,0,H);ln(p,new LineBasicMaterial({color:0x4f625e}));
ln([-H,0,-H,H,0,-H,H,0,-H,H,0,H,H,0,H,-H,0,H,-H,0,H,-H,0,-H],new LineBasicMaterial({color:0xedf0ef}));
p=[];for(const[x,z]of[[-H,-H],[H,-H],[H,H],[-H,H]])p.push(x,0,z,x,256,z);p.push(-H,256,-H,H,256,-H,H,256,-H,H,256,H,H,256,H,-H,256,H,-H,256,H,-H,256,-H);
ln(p,new LineDashedMaterial({color:0x6f837e,dashSize:7,gapSize:7}));
const txt=(t,x,y,z)=>{const q=document.createElement('canvas');q.width=256;q.height=64;const d=q.getContext('2d');d.font='600 40px Barlow,Arial,sans-serif';d.fillStyle='#EDF0EF';d.textAlign='center';d.textBaseline='middle';d.fillText(t,128,32);const m=new CanvasTexture(q);m.colorSpace=SRGBColorSpace;const a=new Sprite(new SpriteMaterial({map:m,depthTest:false,toneMapped:false}));a.scale.set(76,19,1);a.position.set(x,y,z);g.add(a)};
const rot=()=>{txt('256 mm',0,-6,H+20);txt('256 mm',H+22,-6,0);txt('256 mm',H+8,222,H+8)};
(document.fonts?document.fonts.load('600 40px Barlow').catch(()=>{}):Promise.resolve()).then(rot);
// soporte de eje reforzado: base atornillada, cuerpo con alojamiento y cuatro nervios
const corte=new Plane(new Vector3(0,-1,0),200);
const mat=new MeshStandardMaterial({color:0xffb81f,roughness:.55,metalness:.05,clippingPlanes:[corte],side:FrontSide,clipShadows:true});
mat.onBeforeCompile=h=>{h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y;');
h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <color_fragment>','#include <color_fragment>\nfloat w=fwidth(vY);diffuseColor.rgb*=1.-.09*(.5+.5*sin(vY*2.6))*(1.-smoothstep(.5,1.3,w));')};
const dentro=new MeshBasicMaterial({color:0xc98a0c,clippingPlanes:[corte],side:BackSide});
const pz=new Group();g.add(pz);
const add=(geo,fn)=>{for(const m of[mat,dentro]){const e=new Mesh(geo,m);fn&&fn(e);if(m===mat){e.castShadow=e.receiveShadow=true}pz.add(e)}};
const circ=(h,x,y,q)=>{const a=new Path();a.absarc(x,y,q,0,Math.PI*2,true);h.holes.push(a)};
const ex=(h,d,b=2)=>new ExtrudeGeometry(h,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:3,curveSegments:64});
const W=88,D=58,R=16,b=new Shape();
b.moveTo(-W+R,-D);b.lineTo(W-R,-D);b.absarc(W-R,-D+R,R,-Math.PI/2,0);b.lineTo(W,D-R);b.absarc(W-R,D-R,R,0,Math.PI/2);b.lineTo(-W+R,D);b.absarc(-W+R,D-R,R,Math.PI/2,Math.PI);b.lineTo(-W,-D+R);b.absarc(-W+R,-D+R,R,Math.PI,1.5*Math.PI);
for(const x of[-66,66])for(const z of[-37,37])circ(b,x,z,9.5);
add(ex(b,18),e=>{e.rotation.x=-Math.PI/2;e.position.y=2});
const CY=104,RO=43,T=40,u=new Shape();const an=.28;
u.moveTo(-60,14);u.lineTo(60,14);u.lineTo(RO*Math.cos(an),CY+RO*Math.sin(an)-14);u.absarc(0,CY,RO,an-.3,Math.PI-an+.3);u.lineTo(-60,14);circ(u,0,CY,27);
add(ex(u,T),e=>e.position.z=-T/2+2);
const an2=new Shape();an2.absarc(0,CY,37,0,Math.PI*2);circ(an2,0,CY,27);
add(ex(an2,T+16,1.5),e=>e.position.z=-(T+16)/2+1.5);
const n=new Shape();n.moveTo(T/2-4,14);n.lineTo(55,14);n.lineTo(55,24);n.lineTo(T/2+6,72);n.lineTo(T/2-4,72);circ(n,T/2+12,31,6.5);
for(const x of[-30,30])for(const sg of[1,-1])add(ex(n,11,1.5),e=>{e.rotation.y=sg>0?-Math.PI/2:Math.PI/2;e.position.set(x+(sg>0?4:-4),0,0)});
// tornillos y casquillo metálicos
const ac=new MeshStandardMaterial({color:0xaeb9b6,roughness:.3,metalness:.75});const met=new Group();g.add(met);
const neg=new MeshStandardMaterial({color:0x1b2422,roughness:.6});
const cil=(a,h,x,y,z,m,q=40)=>{const e=new Mesh(new CylinderGeometry(a,a,h,q),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;met.add(e);return e};
for(const x of[-66,66])for(const z of[-37,37]){cil(12,1.8,x,19,z,ac);cil(8.2,9,x,24,z,ac);cil(4.3,.6,x,28.6,z,neg,6)}
const an3=new Shape();an3.absarc(0,CY,26.6,0,Math.PI*2);circ(an3,0,CY,20);
const cas=new Mesh(ex(an3,T+20,1),ac);cas.position.z=-(T+20)/2+1;cas.castShadow=true;met.add(cas);
// control
const quieto=matchMedia('(prefers-reduced-motion: reduce)');
const ALT=149,ran=document.getElementById('capas'),val=document.getElementById('capas-v'),bot=document.getElementById('imprimir');
let ay=-.62,ax=.42,ty=ay,tx=ax,hy=0,hx=0,arr=false,ux=0,uy=0,vis=true,t0=0,auto=false,sucio=true,giro=!quieto.matches;
const capa=v=>{corte.constant=v>=100?400:Math.max(.2,ALT*v/100);met.visible=v>=100;if(+ran.value!==Math.round(v))ran.value=Math.round(v);val.textContent=v>=100?'Pieza terminada':'Capa '+Math.round(ALT*v/100/.2)+' de '+ALT/.2;ran.setAttribute('aria-valuetext',val.textContent);sucio=true};
const imprime=()=>{if(quieto.matches){capa(100);return}t0=performance.now();auto=true};
ran.addEventListener('input',()=>{auto=false;capa(+ran.value)});bot.addEventListener('click',imprime);
document.querySelectorAll('[data-color]').forEach(x=>x.addEventListener('click',()=>{mat.color.set(x.dataset.color);dentro.color.copy(new Color(x.dataset.color)).multiplyScalar(.6);document.querySelectorAll('[data-color]').forEach(q=>q.setAttribute('aria-pressed',q===x));sucio=true}));
c.addEventListener('pointerdown',e=>{arr=true;giro=false;ux=e.clientX;uy=e.clientY;c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'});
c.addEventListener('pointermove',e=>{if(!arr)return;ty+=(e.clientX-ux)*.009;if(e.pointerType==='mouse')tx=Math.min(1.2,Math.max(.08,tx+(e.clientY-uy)*.006));ux=e.clientX;uy=e.clientY});
const suelta=()=>{arr=false;c.style.cursor='grab'};c.addEventListener('pointerup',suelta);c.addEventListener('pointercancel',suelta);
box.closest('header').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||arr||quieto.matches)return;hy=(e.clientX/innerWidth-.5)*.5;hx=(e.clientY/innerHeight-.5)*.16});
box.addEventListener('keydown',e=>{const d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(!d)return;e.preventDefault();giro=false;ty+=d[0];tx=Math.min(1.2,Math.max(.08,tx+d[1]))});
const tam=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();sucio=true};
new ResizeObserver(tam).observe(box);new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(box);
let ult=0;
r.setAnimationLoop(t=>{if(!vis||document.hidden)return;const dt=Math.min(50,t-ult);ult=t;
if(auto){const q=Math.min(1,(performance.now()-t0)/5200);capa(q*100);if(q>=1)auto=false}
if(giro&&!quieto.matches)ty+=dt*.00013;
const oy=ay,ox=ax,z=quieto.matches?1:.1;ay+=(ty+hy-ay)*z;ax+=(tx+hx-ax)*z;
if(!sucio&&Math.abs(oy-ay)+Math.abs(ox-ax)<1e-5)return;sucio=false;
g.rotation.y=ay;const d=Math.max(750,750/Math.min(1,cam.aspect));cam.position.set(0,112+Math.sin(ax)*d,Math.cos(ax)*d);cam.lookAt(0,112,0);r.render(s,cam)});
box.querySelector('svg').remove();box.prepend(c);box.tabIndex=0;document.getElementById('mandos').hidden=false;tam();capa(quieto.matches?100:0);imprime();
}
try{ini()}catch(e){console.warn('Vista 3D no disponible',e)}
