import * as THREE from 'three';

// ---------- geo ----------
const LAT0=37.5680, LON0=126.9800;
const KX=111320*Math.cos(LAT0*Math.PI/180), KZ=110540;
const LL=(lat,lon)=>new THREE.Vector3((lon-LON0)*KX,0,-(lat-LAT0)*KZ);
const DESTS=[
 {name:'서울역',icon:'🚉',lat:37.5559,lon:126.9723,desc:'구 서울역사 앞'},
 {name:'숭례문',icon:'🏯',lat:37.5597,lon:126.9750,desc:'국보 1호 남대문'},
 {name:'신세계 명동',icon:'🎄',lat:37.5603,lon:126.9792,desc:'크리스마스 LED 파사드'},
 {name:'명동성당',icon:'⛪',lat:37.5630,lon:126.9870,desc:'고딕 양식 성당'},
 {name:'서울시청광장',icon:'🏛️',lat:37.5657,lon:126.9775,desc:'잔디광장'},
 {name:'청계광장',icon:'🌊',lat:37.5690,lon:126.9786,desc:'청계천 시작점'},
 {name:'광화문광장',icon:'🗿',lat:37.5723,lon:126.9769,desc:'세종대왕 동상'},
 {name:'광화문',icon:'⛩️',lat:37.5757,lon:126.9769,desc:'경복궁 정문'},
];
DESTS.forEach(d=>d.pos=LL(d.lat,d.lon));

// ---------- renderer / scene ----------
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.getElementById('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xbdd7ea,420,2600);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,8000);
const sun=new THREE.DirectionalLight(0xffe9c4,3.1);
sun.position.set(-700,950,400); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-240,right:240,top:240,bottom:-240,far:3000});
sun.shadow.bias=-0.00035; sun.shadow.normalBias=0.6; sun.shadow.radius=2.2;
scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x7a7f6e,0.85); scene.add(hemi);
const amb=new THREE.AmbientLight(0xbfd4e6,0.22); scene.add(amb);
// gradient sky dome with sun glow (follows camera)
const skyUniforms={uNight:{value:0},uSunDir:{value:new THREE.Vector3(-0.52,0.62,0.34).normalize()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(3600,28,16),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyUniforms,
 vertexShader:`varying vec3 vD; void main(){vD=normalize(position);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec3 vD; uniform float uNight; uniform vec3 uSunDir;
  float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
   float t=clamp(vD.y,0.0,1.0);
   vec3 day=mix(vec3(0.86,0.91,0.96),vec3(0.30,0.55,0.86),pow(t,0.55));
   day=mix(vec3(0.98,0.90,0.78),day,smoothstep(0.0,0.14,t));
   vec3 night=mix(vec3(0.10,0.14,0.24),vec3(0.015,0.03,0.09),pow(t,0.6));
   vec3 col=mix(day,night,uNight);
   float s=max(dot(vD,uSunDir),0.0);
   col+=vec3(1.0,0.82,0.55)*pow(s,260.0)*1.6*(1.0-uNight);
   col+=vec3(1.0,0.75,0.45)*pow(s,7.0)*0.16*(1.0-uNight);
   float moon=max(dot(vD,normalize(vec3(0.45,0.62,-0.4))),0.0);
   col+=vec3(0.9,0.95,1.0)*smoothstep(0.9993,0.9997,moon)*uNight*1.4;
   col+=vec3(0.75,0.82,1.0)*pow(moon,24.0)*0.07*uNight;
   vec2 sp=floor(vD.xz/max(0.14,abs(vD.y))*90.0);
   float star=step(0.997,h21(sp))*uNight*smoothstep(0.08,0.4,t);
   col+=vec3(star*0.8);
   gl_FragColor=vec4(col,1.0);
  }`}));
sky.frustumCulled=false; scene.add(sky);
let baseFov=60,portrait=false;
function onResize(){
 const vv=window.visualViewport;
 const w=Math.round(vv?vv.width:innerWidth), h=Math.round(vv?vv.height:innerHeight);
 camera.aspect=w/h; portrait=camera.aspect<0.85;
 baseFov=portrait?74:(camera.aspect<1.15?68:60);
 camera.updateProjectionMatrix(); renderer.setSize(w,h);
}
addEventListener('resize',onResize);
addEventListener('orientationchange',()=>setTimeout(onResize,60));
if(window.visualViewport)visualViewport.addEventListener('resize',onResize);
onResize();
function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;

// ---------- procedural textures (all generated, no photos) ----------
function noiseOver(c,w,h,n,cols,aMin,aMax,sMax=3){
 for(let i=0;i<n;i++){c.globalAlpha=aMin+Math.random()*(aMax-aMin);
  c.fillStyle=cols[i%cols.length];
  c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*sMax,1+Math.random()*sMax);}
 c.globalAlpha=1;
}
function repTex(w,h,fn,rx=1,ry=1){const t=ctex(w,h,fn);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
const groundTex=repTex(512,512,(c,w,h)=>{c.fillStyle='#8a8d80';c.fillRect(0,0,w,h);
 // city-block pavement: big slabs + speckle + faint stains
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){
  c.fillStyle=['#878a7c','#82857a','#8b8d7e','#7e8174'][(x+y*4)%4];
  c.fillRect(x*128+2,y*128+2,124,124);}
 noiseOver(c,w,h,9000,['#6f7264','#a2a493','#7c7f70','#989a89'],.12,.4,2.4);
 c.strokeStyle='rgba(60,62,54,.55)';c.lineWidth=3;
 for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,h);c.stroke();
  c.beginPath();c.moveTo(0,i*128);c.lineTo(w,i*128);c.stroke();}
},420,420);
const pavingTex=repTex(512,512,(c,w,h)=>{c.fillStyle='#a8a294';c.fillRect(0,0,w,h);
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  c.fillStyle=(x+y)%2?'#ada796':'#a29c8c';c.fillRect(x*64+1,y*64+1,62,62);}
 noiseOver(c,w,h,7000,['#9d9787','#c9c3b4','#8f897a'],.1,.35,2);
 c.strokeStyle='rgba(90,85,72,.6)';c.lineWidth=2;
 for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();
  c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}
},18,110);
const grassTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#5c9448';c.fillRect(0,0,w,h);
 noiseOver(c,w,h,14000,['#4c8238','#6da855','#578c40','#7cb863'],.25,.7,2.2);
},16,14);
const brickTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#cbb9a4';c.fillRect(0,0,w,h);
 const bh=16,bw=52;
 for(let y=0;y<h/bh;y++)for(let x=-1;x<w/bw+1;x++){
  const off=(y%2)*bw/2;
  c.fillStyle=['#9a5f4a','#a46850','#8f5742','#a96f55'][(x+y*3+9)%4];
  c.fillRect(x*bw+off+2,y*bh+2,bw-4,bh-4);}
 noiseOver(c,w,h,2500,['#7c4a38','#b57f63'],.08,.3,2);
},3,2);
const stoneTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#a79d8a';c.fillRect(0,0,w,h);
 const bh=42;
 for(let y=0;y<h/bh;y++){let x=(y%2)*-40;
  while(x<w){const bw=70+((x*7+y*31)%50+50)%50;
   c.fillStyle=['#b3aa97','#9d9480','#ada48f','#958b76'][(Math.abs(x)+y)%4];
   c.fillRect(x+2,y*bh+2,bw-4,bh-4);x+=bw;}}
 noiseOver(c,w,h,4000,['#877e6a','#c2bba6'],.1,.35,2.4);
},6,2);
const giwaTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#333a43';c.fillRect(0,0,w,h);
 // rows of curved roof tiles
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
  const gx=x*32,gy=y*32;
  const gr=c.createLinearGradient(gx,gy,gx+32,gy);
  gr.addColorStop(0,'#232930');gr.addColorStop(.45,'#4b5561');gr.addColorStop(1,'#20262d');
  c.fillStyle=gr;c.fillRect(gx+1,gy,30,32);
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(gx,gy+29,32,3);
  c.fillStyle='rgba(255,255,255,.14)';c.fillRect(gx+13,gy+2,4,26);}
 noiseOver(c,w,h,1500,['#59636e','#1c2127'],.08,.25,2);
},5,3);

// ---------- ground / backdrop ----------
const groundMat=new THREE.MeshLambertMaterial({map:groundTex});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(4600,4600),groundMat);
ground.rotation.x=-Math.PI/2; ground.position.y=-0.08; ground.receiveShadow=true; scene.add(ground);
function flatRect(cx,cz,w,d,color,y=0.01,tex=null){
 const mat=tex?new THREE.MeshLambertMaterial({map:tex}):new THREE.MeshLambertMaterial({color});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);
 m.rotation.x=-Math.PI/2;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
const sq=LL(37.5723,126.9769); const plazaM=flatRect(sq.x,sq.z,92,640,0xb8b2a4,0.01,pavingTex);
const lawnP=LL(37.5657,126.9775); const lawnM=flatRect(lawnP.x,lawnP.z,95,80,0x5f9e4e,0.012,grassTex);
const cgP=LL(37.5690,126.9786); flatRect(cgP.x,cgP.z,64,48,0xa8a294,0.01,pavingTex);
const namsan=LL(37.5512,126.9882);
const hillMat=new THREE.MeshLambertMaterial({color:0x4d7050,flatShading:true});
const hill=new THREE.Mesh(new THREE.ConeGeometry(580,270,42),hillMat);
for(const hmesh of [hill]){const pa=hmesh.geometry.attributes.position;
 for(let i=0;i<pa.count;i++){const y=pa.getY(i);if(y<130){pa.setX(i,pa.getX(i)*(1+(hash(i,3)-.5)*.22));pa.setZ(i,pa.getZ(i)*(1+(hash(i,9)-.5)*.22));}}
 hmesh.geometry.computeVertexNormals();}
hill.position.set(namsan.x,122,namsan.z); scene.add(hill);
let beacon;
{ const g=new THREE.Group(); const mat=new THREE.MeshLambertMaterial({color:0xe8e4da});
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.2,125,10),mat); shaft.position.y=62;
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(11.5,8,21,12),new THREE.MeshLambertMaterial({color:0xd8d2c4})); pod.position.y=131;
  const spire=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.7,46,8),mat); spire.position.y=164;
  beacon=new THREE.Mesh(new THREE.SphereGeometry(2.4,10,10),new THREE.MeshBasicMaterial({color:0xff4444})); beacon.position.y=188;
  g.add(shaft,pod,spire,beacon); g.position.set(namsan.x,255,namsan.z); scene.add(g); }
const bukak=LL(37.5935,126.9770);
const hill2=new THREE.Mesh(new THREE.ConeGeometry(980,350,42),new THREE.MeshLambertMaterial({color:0x57755a,flatShading:true}));
hill2.position.set(bukak.x,155,bukak.z); scene.add(hill2);
const inwang=LL(37.5800,126.9500);
const hill3=new THREE.Mesh(new THREE.ConeGeometry(760,300,42),new THREE.MeshLambertMaterial({color:0x516f55,flatShading:true}));
hill3.position.set(inwang.x,130,inwang.z); scene.add(hill3);
// clouds
const cloudTex=ctex(256,128,(g)=>{g.clearRect(0,0,256,128);g.fillStyle='rgba(255,255,255,.92)';
 for(const [x,y,r] of [[70,80,42],[120,62,52],[175,80,44],[100,88,38],[155,90,36]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}});
const clouds=new THREE.Group();
for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,opacity:.85,depthWrite:false}));
 s.position.set((hash(i,3)-.5)*3600,340+hash(i,7)*190,(hash(i,11)-.5)*3600);
 const sc=260+hash(i,13)*340; s.scale.set(sc,sc*.42,1); clouds.add(s);}
scene.add(clouds);

// ---------- city from OSM ----------
const city=await (await fetch('./city.json')).json();
const PALETTE=[0xcbb9a0,0xb8c0c8,0xd8cfc0,0xa8b4bc,0xc4a888,0xe0d8cc,0x9fb2c4,0xc9c2b4,0xb09880,0xd4dde4,0xe6e0d4,0xaebfc9,
 0xbfb4a4,0x9aa5ad,0xd6c9ae,0x8fa3b5,0xc7b299,0xe2ddd2,0xa89a86,0xbcc8ce]
 .map(c=>new THREE.Color(c));
const buildingUniforms={uNight:{value:0},uSunDir:{value:new THREE.Vector3(-0.52,0.62,0.34).normalize()}};
const buildingMat=new THREE.ShaderMaterial({
 uniforms:buildingUniforms, fog:false,
 vertexShader:`attribute vec3 color; attribute float aType; attribute float aSeed; attribute float aH;
  varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vT; varying float vS; varying float vH;
  void main(){vC=color; vT=aType; vS=aSeed; vH=aH;
   vN=normalize(mat3(modelMatrix)*normal);
   vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz;
   gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`varying vec3 vC; varying vec3 vN; varying vec3 vW;
  varying float vT; varying float vS; varying float vH;
  uniform float uNight; uniform vec3 uSunDir;
  float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
   return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  void main(){
   vec3 N=normalize(vN);
   vec3 V=normalize(cameraPosition-vW);
   float diff=max(dot(N,uSunDir),0.0);
   float hemiA=0.5+0.5*N.y;
   vec3 dayAmb=mix(vec3(0.42,0.44,0.42),vec3(0.62,0.70,0.82),hemiA);
   vec3 nightAmb=mix(vec3(0.10,0.11,0.14),vec3(0.13,0.17,0.26),hemiA);
   vec3 amb=mix(dayAmb,nightAmb,uNight);
   vec3 sunC=mix(vec3(1.05,0.94,0.78),vec3(0.30,0.38,0.55),uNight);
   vec3 light=amb+sunC*diff*mix(0.85,0.22,uNight);
   vec3 col=vC*light;
   float spec=0.0;
   if(N.y>0.5){
     // rooftop: gravel + panel seams + seed tint
     float g=noise(vW.xz*1.4)*0.16+noise(vW.xz*7.0)*0.08;
     vec2 seam=abs(fract(vW.xz/9.0)-0.5);
     float seamL=smoothstep(0.485,0.5,max(seam.x,seam.y))*0.18;
     col=vC*light*(0.82+g-seamL);
     col=mix(col,col*vec3(0.9,1.02,0.94),step(0.82,vS)*0.5); // some green roofs
   } else {
     vec2 tang=vec2(-N.z,N.x);
     float u=dot(vW.xz,tang);
     float fh = vT>1.5&&vT<2.5 ? 3.6 : 3.15;          // floor height
     float floorI=floor(vW.y/fh);
     float fy=fract(vW.y/fh);
     // facade base variation
     if(vT>2.5){ // brick low-rise: procedural brick courses
       float row=floor(vW.y/0.32);
       float bu=fract(u/0.85+mod(row,2.0)*0.5);
       float mortar=step(bu,0.06)+step(fract(vW.y/0.32),0.14);
       float bt=h21(vec2(floor(u/0.85+mod(row,2.0)*0.5),row)+vS*57.0);
       vec3 brick=mix(vec3(0.52,0.32,0.24),vec3(0.66,0.42,0.30),bt);
       col=mix(brick*light,vec3(0.72,0.66,0.58)*light,clamp(mortar,0.0,1.0)*0.85);
     }
     // vertical panel seams (concrete office)
     if(vT<0.5){
       float seam=smoothstep(0.96,1.0,fract(u/6.3+vS));
       col*=1.0-seam*0.16;
       col*=0.94+0.10*noise(vec2(u*0.35,vW.y*0.35)+vS*31.0);
     }
     // spandrel shadow line under each slab
     col*=1.0-smoothstep(0.10,0.0,fy)*0.22;
     col*=1.0-smoothstep(0.97,1.0,fy)*0.12;
     if(vW.y>4.4){
       // ----- windows -----
       float cw = vT>1.5&&vT<2.5 ? 1.55 : 2.75;       // curtain-wall mullions tighter
       vec2 cell=vec2(floor(u/cw+vS*13.0),floorI);
       vec2 f=vec2(fract(u/cw+vS*13.0),fy);
       float mx = vT>1.5&&vT<2.5 ? 0.045 : 0.20;
       float my0 = vT>1.5&&vT<2.5 ? 0.05 : 0.24;
       float my1 = vT>1.5&&vT<2.5 ? 0.95 : 0.84;
       float win=step(mx,f.x)*step(f.x,1.0-mx)*step(my0,f.y)*step(f.y,my1);
       float r=h21(cell+vS*91.0);
       float r2=h21(cell*1.7+vS*47.0);
       // daytime glass: sky reflection gradient + per-pane tint + blinds
       float fres=pow(1.0-abs(dot(N,V)),2.0);
       vec3 skyRef=mix(vec3(0.35,0.52,0.72),vec3(0.78,0.88,0.97),fres);
       vec3 deepGlass=mix(vec3(0.10,0.16,0.24),vec3(0.20,0.32,0.44),r);
       vec3 dayWin=mix(deepGlass,skyRef,0.35+0.55*fres);
       if(r2>0.72) dayWin=mix(dayWin,vec3(0.82,0.84,0.82),0.55);      // blinds down
       if(vT>1.5&&vT<2.5) dayWin=mix(dayWin,vec3(0.45,0.68,0.82),0.35); // blue curtain wall
       // night glass: lit rooms
       vec3 lit=mix(vec3(1.0,0.74,0.40),vec3(0.82,0.90,1.0),step(0.78,r2))*1.35;
       vec3 nightWin=(r>0.40)? lit*(0.75+0.45*r2) : vec3(0.045,0.065,0.11);
       vec3 winCol=mix(dayWin,nightWin,uNight);
       // mullion cross inside pane
       float mull=(smoothstep(0.485,0.5,f.x)*smoothstep(0.515,0.5,f.x)
                 +smoothstep(0.53,0.545,f.y)*smoothstep(0.565,0.55,f.y));
       if(vT>1.5&&vT<2.5) mull=0.0;
       winCol*=1.0-clamp(mull,0.0,1.0)*0.45*(1.0-uNight*0.6);
       // sun glint on glass
       vec3 Hv=normalize(uSunDir+V);
       spec=pow(max(dot(N,Hv),0.0),90.0)*win*(1.0-uNight)*0.9;
       col=mix(col,winCol,win*0.96);
       // window frame shadow
       float frame=(step(mx-0.035,f.x)*step(f.x,mx)+step(1.0-mx,f.x)*step(f.x,1.0-mx+0.035))
                  *step(my0-0.03,f.y)*step(f.y,my1+0.03);
       col*=1.0-frame*0.25;
     } else if(vW.y>3.15){
       // ----- sign band (1F retail signage) -----
       float seg=floor(u/4.6+vS*7.0);
       float sr=h21(vec2(seg,vS*23.0));
       vec3 signCols[6];
       signCols[0]=vec3(0.85,0.20,0.18); signCols[1]=vec3(0.10,0.45,0.85);
       signCols[2]=vec3(0.95,0.72,0.12); signCols[3]=vec3(0.12,0.65,0.38);
       signCols[4]=vec3(0.92,0.92,0.94); signCols[5]=vec3(0.16,0.16,0.20);
       vec3 sc=signCols[int(mod(sr*6.0,6.0))];
       if(vT<0.5||vT>1.5&&vT<2.5) sc=mix(sc,vec3(0.25,0.28,0.33),0.75); // office: muted
       float sf=fract(u/4.6+vS*7.0);
       // pseudo lettering bars
       float bars=0.0;
       for(int i=0;i<5;i++){
         float bx=0.10+float(i)*0.17;
         float on=step(0.35,h21(vec2(seg*5.0+float(i),vS*11.0)));
         bars+=on*step(bx,sf)*step(sf,bx+0.10)*step(0.30,fract((vW.y-3.15)/1.25))*step(fract((vW.y-3.15)/1.25),0.72);
       }
       vec3 signCol=sc*mix(0.85,1.0,diff);
       signCol=mix(signCol,sc*1.9+vec3(0.25),uNight);              // neon at night
       signCol=mix(signCol,vec3(1.0)*mix(0.9,1.6,uNight),clamp(bars,0.0,1.0)*0.9);
       float gap=step(sf,0.02)+step(0.98,sf);
       col=mix(col,signCol,0.97);
       col*=1.0-gap*0.35;
     } else {
       // ----- ground floor storefront / lobby glass -----
       float pw=3.4;
       vec2 f=vec2(fract(u/pw+vS*5.0),vW.y/3.15);
       float pane=step(0.05,f.x)*step(f.x,0.95)*step(0.06,f.y)*step(f.y,0.94);
       float r=h21(vec2(floor(u/pw+vS*5.0),vS*37.0));
       vec3 shopDay=mix(vec3(0.16,0.24,0.32),vec3(0.42,0.55,0.66),r);
       vec3 shopNight=mix(vec3(1.0,0.80,0.52),vec3(0.85,0.92,1.0),step(0.7,r))*1.25;
       // interior silhouettes: shelves / counter band
       float shelf=step(0.18,f.y)*step(f.y,0.30)+step(0.48,f.y)*step(f.y,0.56);
       vec3 shop=mix(shopDay,shopNight,uNight);
       shop*=1.0-shelf*0.35;
       col=mix(col,shop,pane*0.96);
       vec3 Hv=normalize(uSunDir+V);
       spec=pow(max(dot(N,Hv),0.0),70.0)*pane*(1.0-uNight)*0.7;
     }
     // grime + streetlight bounce near ground
     col*=0.82+0.18*smoothstep(0.0,5.0,vW.y);
     col+=vec3(1.0,0.72,0.42)*uNight*0.10*exp(-vW.y*0.16);
     // parapet shadow just below roofline
     col*=1.0-smoothstep(1.1,0.0,vH-vW.y)*0.18;
   }
   col+=vec3(1.0,0.95,0.85)*spec;
   float fogF=smoothstep(420.0,2600.0,length(vW.xz-cameraPosition.xz));
   vec3 fogC=mix(vec3(0.74,0.84,0.92),vec3(0.05,0.08,0.15),uNight);
   gl_FragColor=vec4(mix(col,fogC,fogF),1.0);
  }`});
const colliders=[]; // {pts:[x,z...], minx,maxx,minz,maxz}
{
 const pos=[],nor=[],col=[],typ=[],sed=[],hgt=[];
 let curType=0,curSeed=0,curH=0;
 const pushTri=(a,b,c,n,cc)=>{for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);col.push(cc.r,cc.g,cc.b);
   typ.push(curType);sed.push(curSeed);hgt.push(curH);}};
 for(const [h,pts] of city.buildings){
  let cx=0,cz=0; for(const p of pts){cx+=p[0];cz+=p[1];} cx/=pts.length; cz/=pts.length;
  const base=PALETTE[Math.floor(hash(cx,cz)*PALETTE.length)].clone();
  base.offsetHSL((hash(cx*3,cz)-.5)*0.02,(hash(cz*3,cx)-.5)*0.08,(hash(cz,cx)-.5)*0.07);
  const roof=base.clone().multiplyScalar(0.58);
  curSeed=hash(cx*1.7,cz*2.3); curH=h;
  // 0 concrete office / 1 retail low / 2 glass curtain / 3 brick low
  curType = h>=42 ? (curSeed>0.38?2:0)
          : h>=17 ? (curSeed>0.72?2:0)
          : (curSeed>0.62?3:1);
  // walls
  for(let i=0;i<pts.length-1;i++){
   const [x1,z1]=pts[i],[x2,z2]=pts[i+1];
   const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz); if(len<0.4) continue;
   let nx=dz/len,nz=-dx/len;
   if((cx-(x1+x2)/2)*nx+(cz-(z1+z2)/2)*nz>0){nx=-nx;nz=-nz;}
   const a=[x1,0,z1],b=[x2,0,z2],c=[x2,h,z2],d=[x1,h,z1],n=[nx,0,nz];
   pushTri(a,b,c,n,base); pushTri(a,c,d,n,base);
  }
  // roof
  const contour=pts.slice(0,-1).map(p=>new THREE.Vector2(p[0],p[1]));
  try{ for(const f of THREE.ShapeUtils.triangulateShape(contour,[])){
    const A=contour[f[0]],B=contour[f[1]],C=contour[f[2]];
    pushTri([A.x,h,A.y],[C.x,h,C.y],[B.x,h,B.y],[0,1,0],roof);
  }}catch(e){}
  let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;
  for(const p of pts){minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);minz=Math.min(minz,p[1]);maxz=Math.max(maxz,p[1]);}
  colliders.push({pts,minx,maxx,minz,maxz});
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setAttribute('aType',new THREE.Float32BufferAttribute(typ,1));
 g.setAttribute('aSeed',new THREE.Float32BufferAttribute(sed,1));
 g.setAttribute('aH',new THREE.Float32BufferAttribute(hgt,1));
 const mesh=new THREE.Mesh(g,buildingMat); mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh);
}
// spatial grid for collision
const grid=new Map(); const CELL=50;
colliders.forEach((c,i)=>{
 for(let gx=Math.floor(c.minx/CELL);gx<=Math.floor(c.maxx/CELL);gx++)
  for(let gz=Math.floor(c.minz/CELL);gz<=Math.floor(c.maxz/CELL);gz++){
   const k=gx+','+gz; if(!grid.has(k))grid.set(k,[]); grid.get(k).push(i);
  }});
function pointInPoly(x,z,pts){let inside=false;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const xi=pts[i][0],zi=pts[i][1],xj=pts[j][0],zj=pts[j][1];
  if(((zi>z)!==(zj>z))&&(x<(xj-xi)*(z-zi)/(zj-zi)+xi)) inside=!inside;
 } return inside;}
function distSeg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1;
 const t=clamp(((px-ax)*dx+(pz-az)*dz)/L,0,1); return Math.hypot(px-(ax+dx*t),pz-(az+dz*t));}
function hitsBuilding(x,z,r=0.75){
 const list=grid.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[];
 for(const i of list){const c=colliders[i];
  if(x<c.minx-r||x>c.maxx+r||z<c.minz-r||z>c.maxz+r) continue;
  if(pointInPoly(x,z,c.pts)) return true;
  for(let k=0;k<c.pts.length-1;k++) if(distSeg(x,z,c.pts[k][0],c.pts[k][1],c.pts[k+1][0],c.pts[k+1][1])<r) return true;
 } return false;
}
// roads — shader asphalt: uv.x across (0..1), uv.y metres along, aW = width, aMajor
const roadUniforms={uNight:{value:0}};
const SW_BODY=`
    vec3 base=mix(vec3(0.62,0.61,0.57),vec3(0.30,0.32,0.38),uNight);
    float slab=smoothstep(0.94,1.0,fract(along/3.0))+smoothstep(0.94,1.0,fract(across/3.0));
    vec3 col=base*(0.92+0.14*noise(vWp.xz*2.2)-clamp(slab,0.0,1.0)*0.22);
    col*=0.9+0.2*noise(vWp.xz*14.0);
    col*=1.0-smoothstep(0.55,0.0,abs(abs(across)-(vW*0.5-1.7)))*0.30;`;
const AS_BODY=`
    vec3 base=mix(vec3(0.16,0.17,0.19),vec3(0.10,0.11,0.14),uNight);
    float agg=noise(vWp.xz*16.0)*0.10+noise(vWp.xz*3.0)*0.07;
    vec3 col=base*(0.9+agg*2.2);
    float lanes=max(1.0,floor(vW/3.4));
    float laneW=vW/lanes;
    float inLane=abs(fract((across+vW*0.5)/laneW)-0.5)*laneW;
    col*=1.0-smoothstep(0.75,0.25,inLane)*0.13;
    float edge=smoothstep(0.30,0.22,abs(abs(across)-(vW*0.5-0.42)));
    col=mix(col,mix(vec3(0.92),vec3(0.75),uNight),edge*0.9);
    float divPos=abs(fract((across+vW*0.5)/laneW+0.5)-0.5)*laneW;
    float dash=step(fract(along/9.0),0.42);
    float divider=smoothstep(0.16,0.10,divPos)*dash*step(0.6,vM);
    float centre=smoothstep(0.17,0.11,abs(across))*step(0.5,vM);
    float centreGap=smoothstep(0.10,0.05,abs(across))*step(0.5,vM);
    col=mix(col,vec3(0.93,0.94,0.95),divider*0.85);
    col=mix(col,vec3(0.95,0.72,0.14),centre*0.9);
    col=mix(col,base,centreGap*0.9);
    float bike=smoothstep(0.75,0.62,abs(abs(across)-(vW*0.5-1.35)))*step(11.0,vW);
    col=mix(col,mix(vec3(0.10,0.42,0.24),vec3(0.06,0.26,0.16),uNight),bike*0.85);
    float bikeMark=smoothstep(0.14,0.09,abs(abs(across)-(vW*0.5-1.35)))
                  *step(fract(along/12.0),0.30)*step(11.0,vW);
    col=mix(col,vec3(0.95),bikeMark*0.8);
    float zebraBand=step(fract(along/180.0),0.035)*step(0.5,vM);
    float zebraStripe=step(fract((across+vW*0.5)/1.15),0.55);
    col=mix(col,vec3(0.92),zebraBand*zebraStripe*0.75);
    float mh=step(0.996,h21(floor(vWp.xz/7.0)));
    col*=1.0-mh*0.35;
    col+=vec3(1.0,0.74,0.44)*uNight*0.05*(0.5+0.5*noise(vWp.xz*0.35));`;
function roadShader(sidewalk){
 return new THREE.ShaderMaterial({
  uniforms:roadUniforms, fog:false, side:THREE.DoubleSide,
  vertexShader:`attribute float aW; attribute float aMajor;
   varying vec2 vUv; varying float vW; varying float vM; varying vec3 vWp;
   void main(){vUv=uv; vW=aW; vM=aMajor;
    vec4 wp=modelMatrix*vec4(position,1.0); vWp=wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying vec2 vUv; varying float vW; varying float vM; varying vec3 vWp;
   uniform float uNight;
   float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
   void main(){
    float across=(vUv.x-0.5)*vW;            // metres from centreline
    float along=vUv.y;
    ${sidewalk?SW_BODY:AS_BODY}
    float fogF=smoothstep(420.0,2600.0,length(vWp.xz-cameraPosition.xz));
    vec3 fogC=mix(vec3(0.74,0.84,0.92),vec3(0.05,0.08,0.15),uNight);
    gl_FragColor=vec4(mix(col,fogC,fogF),1.0);
   }`
 });
}
const roadMat=roadShader(false);
const walkMat=roadShader(true);
const pathMat=new THREE.MeshLambertMaterial({color:0x8f8a7c,side:THREE.DoubleSide});
{
 const rp=[],ruv=[],rw=[],rm=[],pp=[],wp=[],wuv=[],ww=[],wm=[];
 const ribbon=(pts,w,y,arr,uvArr,wArr,mArr,major=0,along0=0)=>{
  let along=along0;
  for(let i=0;i<pts.length-1;i++){
   const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz); if(len<0.5)continue;
   const nx=-dz/len*w/2,nz=dx/len*w/2;
   arr.push(x1+nx,y,z1+nz, x1-nx,y,z1-nz, x2+nx,y,z2+nz, x1-nx,y,z1-nz, x2-nx,y,z2-nz, x2+nx,y,z2+nz);
   if(uvArr){uvArr.push(0,along, 1,along, 0,along+len, 1,along, 1,along+len, 0,along+len);
    for(let k=0;k<6;k++){wArr.push(w);mArr.push(major);}}
   along+=len;
  }};
 for(const [w,major,pts] of city.roads){
  if(w<=3){ribbon(pts,w,0.02,pp,null,null,null);continue;}
  ribbon(pts,w+3.6,0.008,wp,wuv,ww,wm,major);          // sidewalk + curb
  ribbon(pts,w,0.03,rp,ruv,rw,rm,major);               // asphalt
 }
 const mk=(arr,mat,uvArr,wArr,mArr)=>{const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
  if(uvArr){g.setAttribute('uv',new THREE.Float32BufferAttribute(uvArr,2));
   g.setAttribute('aW',new THREE.Float32BufferAttribute(wArr,1));
   g.setAttribute('aMajor',new THREE.Float32BufferAttribute(mArr,1));}
  g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); m.receiveShadow=true; scene.add(m); return m;};
 mk(wp,walkMat,wuv,ww,wm);
 mk(rp,roadMat,ruv,rw,rm);
 mk(pp,pathMat,null,null,null);
}
// Cheonggyecheon water
const waterTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#2a6ea6';c.fillRect(0,0,w,h);
 for(let i=0;i<340;i++){c.globalAlpha=.12+Math.random()*.4;
  c.strokeStyle=['#7fc4e8','#a8dcf2','#1d5a8a','#d6f0fa'][i%4];c.lineWidth=1+Math.random()*2;
  const y=Math.random()*h,x=Math.random()*w,l=14+Math.random()*52;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-3+Math.random()*6,x+l,y);c.stroke();}
 c.globalAlpha=1;},1,40);
const waterMat=new THREE.MeshLambertMaterial({map:waterTex,transparent:true,opacity:.94,side:THREE.DoubleSide});
{
 const wp=[],wuv2=[];
 for(const pts of city.water) for(let i=0;i<pts.length-1;i++){
  const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz); if(len<0.5)continue;
  const nx=-dz/len*7,nz=dx/len*7;
  wp.push(x1+nx,-0.55,z1+nz, x1-nx,-0.55,z1-nz, x2+nx,-0.55,z2+nz, x1-nx,-0.55,z1-nz, x2-nx,-0.55,z2-nz, x2+nx,-0.55,z2+nz);
  wuv2.push(0,i*.14, 1,i*.14, 0,(i+1)*.14, 1,i*.14, 1,(i+1)*.14, 0,(i+1)*.14);
 }
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(wuv2,2)); g.computeVertexNormals();
 scene.add(new THREE.Mesh(g,waterMat));
}

// ---------- landmarks (hand-modeled) ----------
const patinaTex=repTex(256,256,(c,w,h)=>{c.fillStyle='#3d7a68';c.fillRect(0,0,w,h);
 noiseOver(c,w,h,6000,['#2e6355','#4d8f78','#6aa88e','#27584a'],.15,.5,3);
 c.strokeStyle='rgba(20,50,42,.55)';c.lineWidth=3;
 for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);c.stroke();}
 for(let i=0;i<=4;i++){c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();}
},4,2);
const M={
 stone:new THREE.MeshStandardMaterial({map:stoneTex,roughness:.92}),
 stoneD:new THREE.MeshStandardMaterial({map:stoneTex,color:0x9a917e,roughness:.95}),
 tile:new THREE.MeshStandardMaterial({map:giwaTex,roughness:.82}),
 tileR:new THREE.MeshStandardMaterial({map:giwaTex,color:0xb08a76,roughness:.85}),
 red:new THREE.MeshStandardMaterial({color:0xa83a2e,roughness:.7}),
 green:new THREE.MeshStandardMaterial({map:patinaTex,roughness:.55,metalness:.25}),
 beige:new THREE.MeshStandardMaterial({color:0xe3d5b8,roughness:.9}),
 brick:new THREE.MeshStandardMaterial({map:brickTex,roughness:.92}),
 bronze:new THREE.MeshStandardMaterial({color:0x9a7c46,roughness:.45,metalness:.6}),
 gold:new THREE.MeshStandardMaterial({color:0xc9a227,roughness:.32,metalness:.8}),
 dark:new THREE.MeshStandardMaterial({color:0x22262c,roughness:.6}),
 white:new THREE.MeshStandardMaterial({color:0xf2efe8,roughness:.8}),
};
function box(w,h,d,mat,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m;}
function giwaRoof(w,d,h,mat=M.tile){ // hip roof: squashed 4-sided cone + ridge
 const g=new THREE.Group();
 const cone=new THREE.Mesh(new THREE.ConeGeometry(1,h,4,1),mat);
 cone.rotation.y=Math.PI/4; cone.scale.set(w*0.72,1,d*0.72); cone.position.y=h/2; cone.castShadow=true;
 const ridge=box(w*0.42,h*0.22,1.1,mat,0,h*0.98,0);
 const eave=box(w,0.55,d,mat,0,0.28,0);
 g.add(cone,ridge,eave); return g;
}
const dancheongTex=ctex(512,96,(g,w,h)=>{g.fillStyle='#21584c';g.fillRect(0,0,w,h);
 g.fillStyle='#173f36';g.fillRect(0,0,w,10);g.fillRect(0,h-10,w,10);
 const cols=['#c0392b','#e67e22','#f1c40f','#ecf0f1','#2e6fb0'];
 for(let x=0;x<w;x+=42){const cx=x+21;
  g.fillStyle=cols[(x/42)%5];g.beginPath();g.arc(cx,48,17,0,7);g.fill();
  g.fillStyle='#f7f3e8';g.beginPath();g.arc(cx,48,11,0,7);g.fill();
  g.fillStyle=cols[((x/42)+2)%5];g.beginPath();g.arc(cx,48,6.5,0,7);g.fill();
  g.fillStyle='#f1c40f';
  for(let k=0;k<8;k++){const a=k*Math.PI/4;
   g.beginPath();g.arc(cx+Math.cos(a)*21,48+Math.sin(a)*21,3.4,0,7);g.fill();}
  g.strokeStyle='rgba(241,196,15,.8)';g.lineWidth=2.4;
  g.beginPath();g.moveTo(x,14);g.quadraticCurveTo(cx,2,x+42,14);g.stroke();
  g.beginPath();g.moveTo(x,h-14);g.quadraticCurveTo(cx,h-2,x+42,h-14);g.stroke();}
 noiseOver(g,w,h,900,['#123c32','#2e7a66'],.1,.3,2);});
dancheongTex.wrapS=THREE.RepeatWrapping; dancheongTex.repeat.set(3,1);
const latticeTex=repTex(256,128,(c,w,h)=>{c.fillStyle='#6e4232';c.fillRect(0,0,w,h);
 for(let x=0;x<4;x++){const gx=x*64;
  c.fillStyle='#e8dcc4';c.fillRect(gx+7,12,50,h-24);
  c.strokeStyle='#4a2c20';c.lineWidth=3;
  for(let i=0;i<=4;i++){c.beginPath();c.moveTo(gx+7+i*12.5,12);c.lineTo(gx+7+i*12.5,h-12);c.stroke();}
  for(let i=0;i<=3;i++){c.beginPath();c.moveTo(gx+7,12+i*(h-24)/3);c.lineTo(gx+57,12+i*(h-24)/3);c.stroke();}
  c.strokeRect(gx+7,12,50,h-24);}
 c.fillStyle='#8c3a2c';c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);},4,1);
const latticeMat=new THREE.MeshStandardMaterial({map:latticeTex,roughness:.85});
function gate(lat,lon,rotY,scale=1,arches=1){
 const g=new THREE.Group(); const p=LL(lat,lon);
 const base=box(46*scale,11*scale,17*scale,M.stone,0,5.5*scale,0); g.add(base);
 // arch openings (dark insets both faces)
 for(let i=0;i<arches;i++){const ax=(i-(arches-1)/2)*13*scale;
  for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.CircleGeometry(3.4*scale,20,0,Math.PI),
    new THREE.MeshBasicMaterial({color:0x14181e}));
   a.position.set(ax,4.6*scale,s*(8.56*scale)); if(s<0)a.rotation.y=Math.PI; g.add(a);
   g.add(box(6.8*scale,4.6*scale,0.15,new THREE.MeshBasicMaterial({color:0x14181e}),ax,2.3*scale,s*8.56*scale));}}
 // lower pavilion
 const band=new THREE.Mesh(new THREE.BoxGeometry(40*scale,2.2*scale,13*scale),
   new THREE.MeshLambertMaterial({map:dancheongTex}));
 band.position.y=12.1*scale; band.castShadow=true; g.add(band);
 for(let i=-4;i<=4;i++){g.add(box(1.1*scale,5.5*scale,1.1*scale,M.red,i*4.4*scale,15.8*scale,5.6*scale));
   g.add(box(1.1*scale,5.5*scale,1.1*scale,M.red,i*4.4*scale,15.8*scale,-5.6*scale));}
 g.add(box(38*scale,5.2*scale,11.4*scale,latticeMat,0,15.8*scale,0));
 const r1=giwaRoof(46*scale,17*scale,5.5*scale); r1.position.y=18.4*scale; g.add(r1);
 // upper pavilion
 g.add(box(30*scale,4.6*scale,9.5*scale,latticeMat,0,25.6*scale,0));
 const band2=new THREE.Mesh(new THREE.BoxGeometry(32*scale,1.8*scale,11*scale),
   new THREE.MeshLambertMaterial({map:dancheongTex})); band2.position.y=23.2*scale; g.add(band2);
 const r2=giwaRoof(38*scale,15*scale,6*scale); r2.position.y=27.9*scale; g.add(r2);
 // plaque
 const plaque=new THREE.Mesh(new THREE.PlaneGeometry(9*scale,3.4*scale),
   new THREE.MeshLambertMaterial({map:ctex(256,96,(c,w,h)=>{c.fillStyle='#1c2b3a';c.fillRect(0,0,w,h);
     c.strokeStyle='#c9a227';c.lineWidth=6;c.strokeRect(4,4,w-8,h-8);
     c.fillStyle='#f5eeda';c.font='900 52px serif';c.textAlign='center';c.textBaseline='middle';
     c.fillText(arches>1?'光化門':'崇禮門',w/2,h/2+2);})}));
 plaque.position.set(0,25.6*scale,4.85*scale); g.add(plaque);
 g.position.copy(p); g.rotation.y=rotY; scene.add(g); return g;
}
gate(37.55997,126.97531,0.32,0.92,1);            // 숭례문
gate(37.57604,126.97689,0,1.18,3);               // 광화문
// palace walls flanking Gwanghwamun
for(const s of[-1,1]){const w=box(150,7,4,M.stoneD);const p=LL(37.57604,126.97689);
 w.position.set(p.x+s*105,3.5,p.z); scene.add(w);
 const cap=giwaRoof(150,6,2.2); cap.position.set(p.x+s*105,7,p.z); scene.add(cap);}
// Gyeongbokgung Geunjeongjeon silhouette
{ const p=LL(37.57962,126.97699); const g=new THREE.Group();
  g.add(box(52,4,34,M.stone,0,2,0));
  g.add(box(40,10,24,latticeMat,0,9,0));
  const r=giwaRoof(50,32,9); r.position.y=14; g.add(r);
  g.position.copy(p); scene.add(g); }
// Seoul Station (old building + dome)
{ const p=LL(37.55650,126.97070); const g=new THREE.Group();
  const facade=ctex(1024,384,(c,w,h)=>{c.fillStyle='#e6d7ba';c.fillRect(0,0,w,h);
   // brick courses + stone quoins
   for(let y=0;y<h;y+=14){c.fillStyle='rgba(160,120,80,.20)';c.fillRect(0,y,w,2);}
   for(let x=0;x<w;x+=64){c.fillStyle='rgba(150,115,78,.16)';c.fillRect(x,0,2,h);}
   c.fillStyle='#b89a6e';c.fillRect(0,0,w,26);c.fillRect(0,58,w,12);
   c.fillStyle='#8a7a5c';c.fillRect(0,h-34,w,34);
   for(let i=0;i<11;i++){const x=42+i*88;
     c.fillStyle='#f2e8d2';c.beginPath();c.arc(x+28,122,33,Math.PI,0);c.fill();c.fillRect(x-5,122,66,168);
     const gr=c.createLinearGradient(x,90,x,290);
     gr.addColorStop(0,'#5a7d94');gr.addColorStop(.5,'#2e4454');gr.addColorStop(1,'#1c2c38');
     c.fillStyle=gr;c.beginPath();c.arc(x+28,122,27,Math.PI,0);c.fill();c.fillRect(x+1,122,54,162);
     c.strokeStyle='#e8dcc2';c.lineWidth=4;
     c.beginPath();c.moveTo(x+28,95);c.lineTo(x+28,284);c.stroke();
     c.beginPath();c.moveTo(x+1,190);c.lineTo(x+55,190);c.stroke();}
   noiseOver(c,w,h,3500,['#c9b48c','#f4ead2'],.08,.25,2.4);});
  const main=new THREE.Mesh(new THREE.BoxGeometry(96,26,30),
    [M.beige,M.beige,M.beige,M.beige,new THREE.MeshLambertMaterial({map:facade}),M.beige]);
  main.position.y=13; main.castShadow=true; g.add(main);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(15,24,14,0,Math.PI*2,0,Math.PI/2),M.green);
  dome.position.y=26; dome.scale.y=1.25; dome.castShadow=true; g.add(dome);
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(15,15,6,24),M.beige); drum.position.y=26; g.add(drum);
  const spire=new THREE.Mesh(new THREE.CylinderGeometry(.4,2,13,8),M.green); spire.position.y=50; g.add(spire);
  for(const s of[-1,1]){const wing=box(34,17,26,M.brick,s*63,8.5,0);g.add(wing);
    const wr=giwaRoof(38,30,6,M.tileR); wr.position.set(s*63,17,0); g.add(wr);}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(30,5),
    new THREE.MeshBasicMaterial({map:ctex(512,86,(c,w,h)=>{c.fillStyle='#123a6b';c.fillRect(0,0,w,h);
      c.fillStyle='#fff';c.font='900 54px sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText('서울역  SEOUL STATION',w/2,h/2);})}));
  sign.position.set(0,29.5,15.2); g.add(sign);
  g.position.copy(p); g.rotation.y=0.5; scene.add(g); }
// Shinsegae LED facade (animated)
const ledCanvas=document.createElement('canvas'); ledCanvas.width=512; ledCanvas.height=640;
const ledTex=new THREE.CanvasTexture(ledCanvas); ledTex.colorSpace=THREE.SRGBColorSpace;
let ledFrame=0;
function drawLED(){
 const c=ledCanvas.getContext('2d'),w=512,h=640,t=ledFrame++;
 const grad=c.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#0a1e4a'); grad.addColorStop(.6,'#123a7a'); grad.addColorStop(1,'#1a5a8a');
 c.fillStyle=grad; c.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){const x=hash(i,1)*w,y=(hash(i,2)*h+t*(1+hash(i,3)*2))%h;
  c.fillStyle=`rgba(255,255,255,${.35+hash(i,4)*.6})`;c.beginPath();c.arc(x,y,1.6+hash(i,5)*2.4,0,7);c.fill();}
 // christmas tree
 const cx=w/2;
 for(let i=0;i<5;i++){const tw=70+i*62,ty=150+i*78;
  c.fillStyle=i%2?'#0e6b3a':'#128a4a';
  c.beginPath();c.moveTo(cx,ty-90);c.lineTo(cx-tw/2,ty+40);c.lineTo(cx+tw/2,ty+40);c.closePath();c.fill();}
 const cols=['#ff4757','#ffd32a','#2ed573','#1e90ff','#eccc68','#ff6b81'];
 for(let i=0;i<130;i++){const y=110+hash(i,21)*430,spread=(y-60)*0.34;
  const x=cx+(hash(i,22)-.5)*2*spread;
  c.fillStyle=cols[i%6];c.globalAlpha=.55+.45*Math.sin(t*.35+i*1.7);
  c.beginPath();c.arc(x,y,4.2,0,7);c.fill();}
 c.globalAlpha=1;
 c.fillStyle='#ffd32a';c.font='60px serif';c.textAlign='center';c.fillText('★',cx,108);
 c.fillStyle='#fff';c.font='900 44px sans-serif';c.fillText('SHINSEGAE',cx,600);
 c.font='700 25px sans-serif';c.fillStyle='#ffe9a8';c.fillText('Merry Christmas',cx,556);
 ledTex.needsUpdate=true;
}
drawLED();
{ const p=LL(37.56097,126.98098); const g=new THREE.Group();
  const body=box(64,42,52,new THREE.MeshLambertMaterial({color:0xd8cfc0}),0,21,0); g.add(body);
  const led=new THREE.Mesh(new THREE.PlaneGeometry(46,58),
    new THREE.MeshBasicMaterial({map:ledTex}));
  led.position.set(-40,30,0); led.rotation.y=-Math.PI/2; g.add(led);
  const led2=led.clone(); led2.position.set(-6,30,-33); led2.rotation.y=Math.PI; g.add(led2);
  const roofTrim=box(66,2,54,M.gold,0,43,0); g.add(roofTrim);
  g.position.copy(p); g.rotation.y=0.12; scene.add(g); }
// Myeongdong Cathedral
{ const p=LL(37.56332,126.98733); const g=new THREE.Group();
  const brick=M.brick;
  g.add(box(26,20,52,brick,0,10,0));
  const r=giwaRoof(30,56,9,M.tileR); r.rotation.y=Math.PI/2; r.position.y=20; g.add(r);
  const tower=box(13,42,13,brick,0,21,30); g.add(tower);
  const spire=new THREE.Mesh(new THREE.ConeGeometry(9.5,26,4),M.green);
  spire.rotation.y=Math.PI/4; spire.position.set(0,55,30); spire.castShadow=true; g.add(spire);
  const cross=box(.5,6,.5,M.gold,0,70,30); g.add(cross); g.add(box(3.4,.5,.5,M.gold,0,70.8,30));
  const rose=new THREE.Mesh(new THREE.CircleGeometry(4.6,24),
    new THREE.MeshBasicMaterial({map:ctex(128,128,(c)=>{c.fillStyle='#274b8f';c.fillRect(0,0,128,128);
      const cols=['#e74c3c','#f1c40f','#2ecc71','#ecf0f1'];
      for(let i=0;i<12;i++){c.fillStyle=cols[i%4];c.beginPath();
        c.moveTo(64,64);c.arc(64,64,58,i*Math.PI/6,(i+1)*Math.PI/6);c.fill();}
      c.fillStyle='#fff';c.beginPath();c.arc(64,64,13,0,7);c.fill();})}));
  rose.position.set(0,30,36.6); g.add(rose);
  g.position.copy(p); g.rotation.y=-0.35; scene.add(g); }
// City Hall (glass wave + old hall)
{ const p=LL(37.56630,126.97790); const g=new THREE.Group();
  const glassTex=repTex(512,256,(c,w,h)=>{
    const gr=c.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,'#a8cfe8');gr.addColorStop(.45,'#5d8fb8');gr.addColorStop(1,'#33597a');
    c.fillStyle=gr;c.fillRect(0,0,w,h);
    for(let i=0;i<26;i++){c.globalAlpha=.10+Math.random()*.22;c.fillStyle='#eaf6ff';
     const x=Math.random()*w;c.fillRect(x,0,8+Math.random()*30,h);}
    c.globalAlpha=1;c.strokeStyle='rgba(20,40,60,.65)';c.lineWidth=2;
    for(let x=0;x<=w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    for(let y=0;y<=h;y+=36){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
   },3,1);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(88,52,26),
    new THREE.MeshStandardMaterial({map:glassTex,roughness:.18,metalness:.35}));
  glass.position.set(0,26,-16); glass.castShadow=true; g.add(glass);
  g.add(box(72,17,18,M.beige,0,8.5,4));
  const r=giwaRoof(76,22,5,M.tileR); r.position.set(0,17,4); g.add(r);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(34,5.5),
    new THREE.MeshBasicMaterial({map:ctex(512,84,(c,w,h)=>{c.fillStyle='#0f4c81';c.fillRect(0,0,w,h);
      c.fillStyle='#fff';c.font='900 50px sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText('서울특별시청',w/2,h/2);})}));
  sign.position.set(0,40,-2.8); g.add(sign);
  g.position.copy(p); g.rotation.y=0.06; scene.add(g); }
// statues: Yi Sun-sin & Sejong
function statue(lat,lon,kind){
 const p=LL(lat,lon); const g=new THREE.Group();
 g.add(box(9,3.2,9,M.stoneD,0,1.6,0));
 if(kind==='yi'){
  g.add(box(3.4,6.5,2.2,M.bronze,0,6.4,0));                       // armor torso
  const head=new THREE.Mesh(new THREE.SphereGeometry(1.25,14,12),M.bronze); head.position.y=10.6; g.add(head);
  const helm=new THREE.Mesh(new THREE.ConeGeometry(1.7,2.2,12),M.bronze); helm.position.y=12; g.add(helm);
  const sword=box(.35,7.5,.9,new THREE.MeshLambertMaterial({color:0xc8ccd2}),0,4.6,1.7); g.add(sword);
  g.add(box(1,4.6,1,M.bronze,-2.2,7,0)); g.add(box(1,4.6,1,M.bronze,2.2,7,0));
 }else{
  g.add(box(6.4,3.4,5.4,M.bronze,0,4.9,0));                        // seated robe
  g.add(box(3.8,4.6,2.6,M.bronze,0,8.6,0));
  const head=new THREE.Mesh(new THREE.SphereGeometry(1.35,14,12),M.bronze); head.position.y=12; g.add(head);
  g.add(box(2.6,1.5,2.6,M.dark,0,13.4,0));                          // ikseongwan hat
  g.add(box(1.2,2.6,.5,M.dark,0,13.2,-1.7));
  const book=box(3.6,.5,2.6,M.white,0,7.4,2.2); book.rotation.x=-.4; g.add(book);
 }
 g.position.copy(p); g.rotation.y=Math.PI; scene.add(g);
}
statue(37.57080,126.97690,'yi');
statue(37.57260,126.97690,'sejong');
// Cheonggyecheon bridges + waterfall wall at plaza
{ const p=LL(37.56900,126.97860);
  const fall=new THREE.Mesh(new THREE.PlaneGeometry(30,7),
    new THREE.MeshLambertMaterial({color:0x9fd4f2,transparent:true,opacity:.9}));
  fall.position.set(p.x+22,2.2,p.z); fall.rotation.y=-Math.PI/2; scene.add(fall);
  const spiral=box(6,10,6,M.stone,p.x-16,5,p.z-14); scene.add(spiral); }

// ---------- trees / lamps ----------
const treePts=[];
for(const [w,major,pts] of city.roads){
 if(w<9) continue;
 for(let i=0;i<pts.length-1;i++){
  const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const len=Math.hypot(x2-x1,z2-z1);
  const n=Math.floor(len/26);
  for(let k=0;k<n;k++){const t=(k+.5)/Math.max(n,1);
   const dx=(x2-x1)/len,dz=(z2-z1)/len;
   for(const s of[-1,1]){const x=lerp(x1,x2,t)-dz*s*(w/2+3.2), z=lerp(z1,z2,t)+dx*s*(w/2+3.2);
    const sp=LL(37.55637,126.97387); // spawn: keep the start view clear
    if(Math.hypot(x-sp.x,z-sp.z)<20) continue;
    if(DESTS.some(d=>Math.hypot(x-d.pos.x,z-d.pos.z)<12)) continue;
    if(!hitsBuilding(x,z,1.2)) treePts.push([x,z]);}}
 }
}
{
 const trunkG=new THREE.CylinderGeometry(.14,.26,3.6,7);
 const crownG=new THREE.IcosahedronGeometry(1.32,1);
 { const pa=crownG.attributes.position;           // irregular canopy silhouette
   for(let i=0;i<pa.count;i++){const f=1+(hash(i,7)-.5)*.34;
    pa.setXYZ(i,pa.getX(i)*f,pa.getY(i)*f,pa.getZ(i)*f);}
   crownG.computeVertexNormals(); }
 const trunkM=new THREE.MeshStandardMaterial({color:0x5d4230,roughness:.95});
 const crownM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true});
 const trunks=new THREE.InstancedMesh(trunkG,trunkM,treePts.length);
 const crowns=new THREE.InstancedMesh(crownG,crownM,treePts.length);
 const crowns2=new THREE.InstancedMesh(crownG,crownM,treePts.length);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),cc=new THREE.Color();
 const treeData=[];
 treePts.forEach(([x,z],i)=>{const s=.72+hash(x,z)*.48;
  const rot=hash(z,x)*6.28, rot2=hash(x*2,z)*6.28;
  const ox=(hash(z,x*3)-.5)*1.1, oz=(hash(x,z*3)-.5)*1.1;
  treeData.push({x,z,s,rot,rot2,ox,oz,hidden:false});
  e.set(0,rot,0); q.setFromEuler(e);
  m4.compose(new THREE.Vector3(x,1.8*s,z),q,new THREE.Vector3(s,s,s)); trunks.setMatrixAt(i,m4);
  m4.compose(new THREE.Vector3(x,5.1*s,z),q,new THREE.Vector3(s,s*1.12,s)); crowns.setMatrixAt(i,m4);
  e.set(0,rot2,0); q.setFromEuler(e);
  m4.compose(new THREE.Vector3(x+ox,6.2*s,z+oz),q,
    new THREE.Vector3(s*.64,s*.7,s*.64)); crowns2.setMatrixAt(i,m4);
  cc.setHSL(0.29+hash(x*5,z)*0.05,0.34+hash(z*5,x)*0.16,0.20+hash(x,z*7)*0.10);
  crowns.setColorAt(i,cc); crowns2.setColorAt(i,cc.clone().offsetHSL(0,0,0.045));});
 trunks.castShadow=crowns.castShadow=crowns2.castShadow=true;
 scene.add(trunks,crowns,crowns2);
 window.__crowns=crowns; window.__crowns2=crowns2;
 // hide canopies the camera is inside / right next to, so they never block the view
 const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
 window.__treeFade=()=>{
  let dirty=false;
  for(let i=0;i<treeData.length;i++){const t=treeData[i];
   const d=Math.hypot(camera.position.x-t.x,camera.position.z-t.z);
   const hide=t.hidden?(d<6.2&&camera.position.y<8.4*t.s):(d<4.6&&camera.position.y<7.6*t.s);
   if(hide===t.hidden)continue;
   t.hidden=hide; dirty=true;
   const k=hide?0.001:1;
   _e.set(0,t.rot,0);_q.setFromEuler(_e);
   _m4.compose(_v.set(t.x,5.1*t.s,t.z),_q,_s.set(t.s*k,t.s*1.12*k,t.s*k));
   crowns.setMatrixAt(i,_m4);
   _e.set(0,t.rot2,0);_q.setFromEuler(_e);
   _m4.compose(_v.set(t.x+t.ox,6.2*t.s,t.z+t.oz),_q,_s.set(t.s*.64*k,t.s*.7*k,t.s*.64*k));
   crowns2.setMatrixAt(i,_m4);
  }
  if(dirty){crowns.instanceMatrix.needsUpdate=true;crowns2.instanceMatrix.needsUpdate=true;}
 };
}
// lamps (glow points at night)
let lampPts;
{
 const pts=treePts.filter((_,i)=>i%2===0);
 const pos=new Float32Array(pts.length*3);
 pts.forEach(([x,z],i)=>{pos[i*3]=x;pos[i*3+1]=6.4;pos[i*3+2]=z;});
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const glowTex=ctex(128,128,(c)=>{const gr=c.createRadialGradient(64,64,2,64,64,62);
   gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(.25,'rgba(255,205,130,.75)');
   gr.addColorStop(1,'rgba(255,180,90,0)');c.fillStyle=gr;c.fillRect(0,0,128,128);});
 lampPts=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:0xffd9a0,size:7.5,sizeAttenuation:true,
   transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
 scene.add(lampPts);
 // warm light pools on the pavement
 const poolG=new THREE.CircleGeometry(6.5,20);
 const poolM=new THREE.MeshBasicMaterial({map:glowTex,color:0xffbe78,transparent:true,opacity:0,
   depthWrite:false,blending:THREE.AdditiveBlending});
 window.__lampPools=new THREE.InstancedMesh(poolG,poolM,pts.length);
 { const m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
   pts.forEach(([x,z],i)=>{m4.compose(new THREE.Vector3(x,0.06,z),q,new THREE.Vector3(1,1,1));
    window.__lampPools.setMatrixAt(i,m4);}); }
 scene.add(window.__lampPools);
 const poleG=new THREE.CylinderGeometry(.09,.12,6.4,5);
 const poles=new THREE.InstancedMesh(poleG,new THREE.MeshLambertMaterial({color:0x555c63}),pts.length);
 const m4=new THREE.Matrix4();
 pts.forEach(([x,z],i)=>{m4.makeTranslation(x,3.2,z);poles.setMatrixAt(i,m4);});
 scene.add(poles);
}
// ---------- cars on Sejong-daero / Taepyeong-ro ----------
const cars=[];
{
 const carCols=[0xd23b3b,0x2b5ea7,0xe8e8e8,0x22262c,0xf2b134,0x7a8894,0x3f9e63];
 const roadX=LL(37.568,126.9769).x;
 for(let i=0;i<26;i++){
  const g=new THREE.Group();
  const c=carCols[i%carCols.length];
  const paint=new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.55});
  g.add(box(1.9,.62,4.4,paint,0,.62,0));
  g.add(box(1.94,.20,4.44,paint,0,.40,0));
  g.add(box(1.7,.58,2.3,new THREE.MeshStandardMaterial({color:0x16222e,roughness:.12,metalness:.4}),0,1.18,-.15));
  const hl=new THREE.MeshBasicMaterial({color:0xfff3c8});
  const tl=new THREE.MeshBasicMaterial({color:0xd92b2b});
  for(const sx of[-.62,.62]){g.add(box(.42,.16,.06,hl,sx,.68,2.21));g.add(box(.46,.14,.06,tl,sx,.72,-2.21));}
  g.add(box(1.5,.3,.08,M.dark,0,.38,2.2));
  for(const [wx,wz] of [[-.85,1.45],[.85,1.45],[-.85,-1.45],[.85,-1.45]]){
   const wh=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.26,12),M.dark);
   wh.rotation.z=Math.PI/2; wh.position.set(wx,.36,wz); g.add(wh);}
  const lane=i%2? 7.5:-7.5, dir=i%2?1:-1;
  g.position.set(roadX+lane,0,-1250+ (i*97)%2400);
  g.rotation.y=dir>0?0:Math.PI;
  scene.add(g); cars.push({g,dir,speed:9+hash(i,5)*6});
 }
}
// pedestrians on plaza / cheonggye
const peds=[];
{
 const cols=[0xe74c3c,0x3498db,0xf1c40f,0xecf0f1,0x9b59b6,0xe67e22,0x1abc9c];
 for(let i=0;i<40;i++){
  const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.85,3,8),
    new THREE.MeshLambertMaterial({color:cols[i%7]})); body.position.y=1.05; body.castShadow=true;
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,10,10),
    new THREE.MeshLambertMaterial({color:0xf0c8a0})); head.position.y=1.95;
  g.add(body,head);
  const zone=i%2? sq:cgP;
  g.position.set(zone.x+(hash(i,31)-.5)*60,0,zone.z+(hash(i,37)-.5)*(i%2?420:36));
  scene.add(g);
  peds.push({g,ang:hash(i,41)*6.28,speed:.7+hash(i,43)*.9,phase:hash(i,47)*6.28});
 }
}

// ---------- bike + rider (따릉이풍) ----------
function tube(a,b,r,mat){const d=new THREE.Vector3().subVectors(b,a),len=d.length();
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),mat);
 m.position.copy(a).addScaledVector(d,.5);
 m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
 m.castShadow=true; return m;}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const bike=new THREE.Group(); const bikeLean=new THREE.Group(); bike.add(bikeLean); scene.add(bike);
let wheelF,wheelR,legL,legR,shinL,shinR,armL,armR,crank;
{
 const green=new THREE.MeshStandardMaterial({color:0x1db954,roughness:.35,metalness:.3});
 const frameM=new THREE.MeshStandardMaterial({color:0xf4f6f4,roughness:.3,metalness:.45});
 const tireM=new THREE.MeshLambertMaterial({color:0x22262c});
 const mkWheel=()=>{const g=new THREE.Group(); const spin=new THREE.Group(); g.add(spin);
  const tire=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,10,28),tireM);
  tire.rotation.y=Math.PI/2; tire.castShadow=true; spin.add(tire);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.30,.022,8,28),green);
  rim.rotation.y=Math.PI/2; spin.add(rim);
  for(let i=0;i<6;i++){const sp=box(.02,.58,.02,new THREE.MeshLambertMaterial({color:0xc8ccd2}));
    sp.rotation.x=i*Math.PI/6; spin.add(sp);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.09,10),green);
  hub.rotation.z=Math.PI/2; spin.add(hub);
  g.userData.spin=spin; return g;};
 wheelR=mkWheel(); wheelR.position.set(0,.34,-.52); bikeLean.add(wheelR);
 wheelF=mkWheel(); wheelF.position.set(0,.34,.56); bikeLean.add(wheelF);
 const rear=V(0,.34,-.52),front=V(0,.34,.56),bb=V(0,.30,-.05),seat=V(0,.92,-.30),head=V(0,.95,.42);
 bikeLean.add(tube(rear,bb,.035,frameM),tube(bb,head,.04,frameM),tube(seat,head,.035,frameM),
   tube(bb,seat,.035,frameM),tube(rear,seat,.028,frameM),tube(head,front,.03,green),
   tube(head,V(0,1.06,.40),.03,frameM));
 // handlebar + basket + saddle + fenders
 const bar=tube(V(-.30,1.08,.40),V(.30,1.08,.40),.025,M.dark); bikeLean.add(bar);
 const basket=new THREE.Mesh(new THREE.BoxGeometry(.44,.30,.34),
   new THREE.MeshLambertMaterial({color:0x2b2f36,wireframe:true}));
 basket.position.set(0,.82,.66); bikeLean.add(basket);
 bikeLean.add(box(.40,.05,.30,green,0,.66,.66));
 bikeLean.add(box(.24,.07,.30,M.dark,0,.96,-.32));
 for(const wz of[-.52,.56]){const fen=new THREE.Mesh(new THREE.TorusGeometry(.40,.035,6,16,Math.PI*.8),green);
   fen.rotation.y=Math.PI/2; fen.rotation.x=0; fen.position.set(0,.34,wz); bikeLean.add(fen);}
 crank=new THREE.Group(); crank.position.copy(bb);
 crank.add(box(.05,.34,.05,M.dark,0,0,.09)); crank.add(box(.16,.04,.10,M.dark,0,.18,.13));
 crank.add(box(.16,.04,.10,M.dark,0,-.18,-.13)); bikeLean.add(crank);
 // rider
 const plaid=ctex(256,256,(c,w,h)=>{c.fillStyle='#b8433a';c.fillRect(0,0,w,h);
   c.fillStyle='rgba(255,255,255,.55)';
   for(let i=0;i<w;i+=42){c.fillRect(i,0,9,h);c.fillRect(0,i,w,9);}
   c.fillStyle='rgba(30,40,80,.5)';
   for(let i=21;i<w;i+=42){c.fillRect(i,0,6,h);c.fillRect(0,i,w,6);}});
 const shirtM=new THREE.MeshStandardMaterial({map:plaid,roughness:.9});
 const skinM=new THREE.MeshStandardMaterial({color:0xf0c8a0,roughness:.65});
 const pantsM=new THREE.MeshStandardMaterial({map:repTex(128,128,(c,w,h)=>{
   c.fillStyle='#2e3d54';c.fillRect(0,0,w,h);
   c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=1;
   for(let i=0;i<w;i+=4){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.stroke();}
   noiseOver(c,w,h,900,['#24334a','#3a4d68'],.15,.4,2);},2,2),roughness:.92});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.21,.42,4,10),shirtM);
 torso.position.set(0,1.42,-.18); torso.rotation.x=.42; torso.castShadow=true; bikeLean.add(torso);
 const headM=new THREE.Mesh(new THREE.SphereGeometry(.165,16,14),skinM);
 headM.position.set(0,1.86,.02); headM.castShadow=true; bikeLean.add(headM);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.172,16,12,0,Math.PI*2,0,Math.PI/1.9),
   new THREE.MeshStandardMaterial({color:0x2a2019,roughness:.85}));
 hair.position.set(0,1.875,-.018); hair.rotation.x=-.35; bikeLean.add(hair);
 for(const sx of[-.058,.058]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.016,8,8),M.dark);
   eye.position.set(sx,1.885,.155); bikeLean.add(eye);}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.022,8,8),skinM);
 nose.position.set(0,1.845,.165); bikeLean.add(nose);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.185,16,10,0,Math.PI*2,0,Math.PI/2.6),
   new THREE.MeshStandardMaterial({color:0x1db954,roughness:.7}));
 cap.position.set(0,1.90,.02); bikeLean.add(cap);
 bikeLean.add(box(.20,.03,.18,new THREE.MeshLambertMaterial({color:0x159947}),0,1.93,.20));
 const mkArm=s=>{const g=new THREE.Group(); g.position.set(s*.22,1.62,-.06);
   const up=tube(V(0,0,0),V(s*.07,-.30,.26),.065,shirtM); g.add(up);
   const fo=tube(V(s*.07,-.30,.26),V(s*.08,-.54,.46),.05,skinM); g.add(fo);
   bikeLean.add(g); return g;};
 armL=mkArm(-1); armR=mkArm(1);
 const mkLeg=s=>{const hip=new THREE.Group(); hip.position.set(s*.13,1.12,-.30);
   const thigh=tube(V(0,0,0),V(0,-.42,.10),.085,pantsM); hip.add(thigh);
   const shin=new THREE.Group(); shin.position.set(0,-.42,.10);
   shin.add(tube(V(0,0,0),V(0,-.42,-.02),.06,pantsM));
   shin.add(box(.11,.06,.26,M.white,0,-.44,.05));
   hip.add(shin); bikeLean.add(hip); return [hip,shin];};
 [legL,shinL]=mkLeg(-1); [legR,shinR]=mkLeg(1);
}

// ---------- snow ----------
const SNOW=2600; const snowPos=new Float32Array(SNOW*3);
for(let i=0;i<SNOW;i++){snowPos[i*3]=(Math.random()-.5)*160;snowPos[i*3+1]=Math.random()*70;snowPos[i*3+2]=(Math.random()-.5)*160;}
const snowGeo=new THREE.BufferGeometry(); snowGeo.setAttribute('position',new THREE.BufferAttribute(snowPos,3));
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.55,transparent:true,opacity:.9,depthWrite:false}));
snow.visible=false; scene.add(snow);

// destination beacon
const beaconG=new THREE.Group();
const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,90,18,1,true),
 new THREE.MeshBasicMaterial({color:0x37e08b,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));
beam.position.y=45;
const ring=new THREE.Mesh(new THREE.TorusGeometry(7,.45,10,40),
 new THREE.MeshBasicMaterial({color:0x37e08b}));
ring.rotation.x=Math.PI/2; ring.position.y=.6;
beaconG.add(beam,ring); beaconG.visible=false; scene.add(beaconG);

// ---------- state / UI ----------
const startPos=LL(37.55637,126.97387); // on the road by Seoul Station, facing 신세계
const S={pos:startPos.clone(),heading:1.98,speed:0,vy:0,y:0,pedalPhase:0,
 steer:0,accel:0,brakeHold:0,camHeading:1.98,camLook:null,pedalRate:0,
 dest:null,auto:false,route:null,routeIdx:0,night:false,camMode:0,stamps:new Set(),dist:0,time:0};
bike.position.copy(S.pos);
camera.position.set(S.pos.x-Math.sin(S.heading)*9.6,3.9,S.pos.z-Math.cos(S.heading)*9.6);
const $=id=>document.getElementById(id);
const stampsEl=$('stamps');
DESTS.forEach(d=>{const s=document.createElement('div');s.className='stamp';s.textContent=d.icon;s.title=d.name;stampsEl.appendChild(s);d.el=s;});
let toastTimer=null;
function toast(big,small){const t=$('toast');t.querySelector('.big').textContent=big;
 t.querySelector('.small').textContent=small;t.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3400);}
function setDest(d,announce=true){S.dest=d;
 beaconG.position.copy(d.pos); beaconG.visible=true;
 $('destname').textContent=d.icon+' '+d.name;
 if(announce) toast(d.icon+' '+d.name+'으로 출발!',d.desc+' · 화살표를 따라가줘');
}
const destlist=$('destlist');
function renderDestList(){destlist.innerHTML='';
 DESTS.forEach(d=>{const b=document.createElement('button');b.className='dest';
  const dist=Math.round(S.pos.distanceTo(d.pos));
  b.innerHTML=`<span>${d.icon} ${d.name} <small>${d.desc}</small></span><span>${S.stamps.has(d.name)?'<span class="done">★ 스탬프</span> ':''}<small>${dist}m</small></span>`;
  b.onclick=()=>{setDest(d);$('panel').classList.remove('show');};
  destlist.appendChild(b);});}
$('btnDest').onclick=()=>{renderDestList();$('panel').classList.add('show');};
$('btnClose').onclick=()=>$('panel').classList.remove('show');
$('panel').addEventListener('click',e=>{if(e.target.id==='panel')e.target.classList.remove('show');});
// ---------- road graph routing (A*) ----------
let graph=null;
function buildGraph(){
 const nodes=new Map(),adj=new Map();
 const nid=p=>{const k=Math.round(p[0]/4)+','+Math.round(p[1]/4);
  if(!nodes.has(k)){nodes.set(k,p);adj.set(k,[]);} return k;};
 for(const [w,major,pts] of city.roads){ if(w<5)continue;
  const ids=pts.map(nid);
  for(let i=0;i<ids.length-1;i++){const a=ids[i],b=ids[i+1]; if(a===b)continue;
   const d=Math.hypot(nodes.get(a)[0]-nodes.get(b)[0],nodes.get(a)[1]-nodes.get(b)[1]);
   adj.get(a).push([b,d]); adj.get(b).push([a,d]);}}
 const gridM=new Map();
 for(const [k,p] of nodes){const gk=Math.floor(p[0]/20)+','+Math.floor(p[1]/20);
  if(!gridM.has(gk))gridM.set(gk,[]); gridM.get(gk).push(k);}
 for(const [k,p] of nodes){const gx=Math.floor(p[0]/20),gz=Math.floor(p[1]/20);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
   for(const k2 of gridM.get((gx+dx)+','+(gz+dz))||[]){
    if(k2<=k)continue; const q=nodes.get(k2);
    const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
    if(d<18){adj.get(k).push([k2,d]);adj.get(k2).push([k,d]);}}}
 graph={nodes,adj};
}
function routeTo(target){
 if(!graph)buildGraph();
 const {nodes,adj}=graph;
 const nearest=p=>{let bk=null,bd=1e18;
  for(const [k,q] of nodes){const d=(q[0]-p.x)**2+(q[1]-p.z)**2; if(d<bd){bd=d;bk=k;}} return bk;};
 const s=nearest(S.pos),t=nearest(target);
 const gs=new Map([[s,0]]),came=new Map([[s,null]]);
 const open=[[0,s]]; // simple binary heap
 const push=item=>{open.push(item);let i=open.length-1;
  while(i>0){const par=(i-1)>>1; if(open[par][0]<=open[i][0])break;
   [open[par],open[i]]=[open[i],open[par]]; i=par;}};
 const pop=()=>{const top=open[0],last=open.pop();
  if(open.length){open[0]=last;let i=0;
   for(;;){let l=2*i+1,r=l+1,m=i;
    if(l<open.length&&open[l][0]<open[m][0])m=l;
    if(r<open.length&&open[r][0]<open[m][0])m=r;
    if(m===i)break; [open[m],open[i]]=[open[i],open[m]]; i=m;}}
  return top;};
 const tp=nodes.get(t);
 while(open.length){const [f,u]=pop(); if(u===t)break;
  for(const [v,d] of adj.get(u)){const ng=gs.get(u)+d;
   if(ng<(gs.get(v)??1e18)){gs.set(v,ng);came.set(v,u);
    const q=nodes.get(v);
    push([ng+Math.hypot(q[0]-tp[0],q[1]-tp[1]),v]);}}}
 if(!came.has(t))return null;
 const path=[]; let u=t;
 while(u!==null){const q=nodes.get(u);path.push(new THREE.Vector3(q[0],0,q[1]));u=came.get(u);}
 path.reverse(); if(!hitsBuilding(target.x,target.z,2))path.push(target.clone());
 // simplify collinear-ish points
 const simp=[path[0]];
 for(let i=1;i<path.length-1;i++){
  if(simp[simp.length-1].distanceTo(path[i])>8)simp.push(path[i]);}
 simp.push(path[path.length-1]);
 return simp;
}
let routeLine=null;
function showRoute(pts){
 if(routeLine){scene.remove(routeLine);routeLine.geometry.dispose();}
 if(!pts){routeLine=null;return;}
 const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(p.x,0.35,p.z)));
 routeLine=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x37e08b,transparent:true,opacity:.9}));
 scene.add(routeLine);
}
// AUTO tour through destinations, following real roads
const TOUR_ORDER=[0,1,2,4,5,6,7];
let tourDestIdx=0,stuckTime=0,reverseTime=0;
function startAutoLeg(){
 const d=DESTS[TOUR_ORDER[tourDestIdx]];
 setDest(d,false);
 S.route=routeTo(d.pos); S.routeIdx=0; showRoute(S.route);
 toast('▶ AUTO 투어',d.icon+' '+d.name+'으로 가는 중 · 실제 도로 따라 달려');
}
$('btnAuto').onclick=()=>{S.auto=!S.auto;$('btnAuto').classList.toggle('on',S.auto);
 $('btnAuto').textContent=S.auto?'⏸ AUTO':'▶ AUTO';
 if(S.auto){let best=1e18;
  TOUR_ORDER.forEach((di,i)=>{const d=S.pos.distanceTo(DESTS[di].pos);
   if(d<best){best=d;tourDestIdx=i;}});
  tourDestIdx=Math.min(tourDestIdx+1,TOUR_ORDER.length-1);
  startAutoLeg();}
 else showRoute(null);};
$('btnCam').onclick=()=>{S.camMode=(S.camMode+1)%3;
 toast(['📷 체이스 캠','📷 라이더 시점','📷 하이 캠'][S.camMode],'');};
function setNight(on){S.night=on;$('btnNight').classList.toggle('on',on);
 $('btnNight').textContent=on?'☀️ 낮':'❄️ 겨울밤';
 buildingUniforms.uNight.value=on?1:0;
 skyUniforms.uNight.value=on?1:0;
 roadUniforms.uNight.value=on?1:0;
 scene.fog.color.set(on?0x0d1626:0xbdd7ea);
 scene.fog.near=on?340:420; scene.fog.far=on?2200:2600;
 sun.intensity=on?0.5:3.1; sun.color.set(on?0xa9c2e8:0xffe9c4);
 hemi.intensity=on?0.34:0.85; hemi.color.set(on?0x8fa8cc:0xcfe6ff);
 amb.intensity=on?0.10:0.22;
 groundMat.color.set(on?0xb9c6d4:0xffffff);
 plazaM.material.color.set(on?0xc4cedd:0xffffff);
 lawnM.material.color.set(on?0xd7e2da:0xffffff);
 hillMat.color.set(on?0x2c4152:0x4d7050);
 lampPts.material.opacity=on?0.95:0;
 if(window.__lampPools)window.__lampPools.material.opacity=on?0.34:0;
 if(window.__crowns){window.__crowns.material.color.set(on?0xcfd8ce:0xffffff);
  window.__crowns2.material.color.set(on?0xe2e9e0:0xffffff);}
 snow.visible=on; clouds.visible=!on;
 renderer.toneMappingExposure=on?1.22:1.12;
}
$('btnNight').onclick=()=>setNight(!S.night);

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;
 if(e.code==='Space')e.preventDefault();
 if(e.code==='KeyC')$('btnCam').click();
 if(e.code==='KeyM')$('btnDest').click();
 if(e.code==='KeyN')setNight(!S.night);
 if(e.code==='KeyB')bell();
});
addEventListener('keyup',e=>keys[e.code]=false);
// block pinch/double-tap zoom, long-press selection/callout, scroll bounce (iOS ignores user-scalable)
for(const ev of['gesturestart','gesturechange','gestureend'])
 addEventListener(ev,e=>e.preventDefault(),{passive:false});
addEventListener('touchmove',e=>{
 if(e.touches.length>1){e.preventDefault();return;}
 if(e.target.closest&&e.target.closest('#panel .card'))return; // dest list may scroll
 e.preventDefault();
},{passive:false});
addEventListener('dblclick',e=>e.preventDefault());
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('selectstart',e=>e.preventDefault());
const touch={};
document.querySelectorAll('.tbtn').forEach(el=>{
 const k=el.dataset.k; const active=new Set();
 const on=e=>{e.preventDefault();active.add(e.pointerId);touch[k]=true;el.classList.add('pressed');
  try{el.setPointerCapture(e.pointerId);}catch(_){}};
 const off=e=>{e.preventDefault();active.delete(e.pointerId);
  if(!active.size){touch[k]=false;el.classList.remove('pressed');}};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);
 el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);
 el.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 el.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
});
let lookYaw=0,lookPitch=0,dragging=false,dragId=null,lastPX=0,lastPY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(dragging)return;
 dragging=true;dragId=e.pointerId;lastPX=e.clientX;lastPY=e.clientY;});
addEventListener('pointerup',e=>{if(e.pointerId===dragId){dragging=false;dragId=null;}});
addEventListener('pointercancel',e=>{if(e.pointerId===dragId){dragging=false;dragId=null;}});
addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==dragId)return;
 lookYaw=clamp(lookYaw-(e.clientX-lastPX)*0.005,-2.6,2.6);
 lookPitch=clamp(lookPitch+(e.clientY-lastPY)*0.003,-0.25,0.7);
 lastPX=e.clientX;lastPY=e.clientY;});
let AC=null,windGain=null;
function audio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();
 const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),ch=buf.getChannelData(0);
 for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
 const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
 const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=420;
 windGain=AC.createGain();windGain.gain.value=0;
 src.connect(f).connect(windGain).connect(AC.destination);src.start();}catch(e){}}
function bell(){audio();if(!AC)return;
 for(const [fr,t0] of [[2093,0],[2637,.14]]){const o=AC.createOscillator(),g=AC.createGain();
  o.frequency.value=fr;o.type='sine';g.gain.setValueAtTime(.22,AC.currentTime+t0);
  g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+.7);
  o.connect(g).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+.75);}}
addEventListener('pointerdown',audio,{once:true});
addEventListener('keydown',audio,{once:true});

// ---------- minimap ----------
const mm=$('minimap').getContext('2d');
function drawMinimap(){
 const W=296,H=296,range=620,sc=W/(range*2);
 mm.clearRect(0,0,W,H);
 mm.fillStyle=S.night?'rgba(10,18,36,.9)':'rgba(24,38,30,.88)'; mm.fillRect(0,0,W,H);
 const px=x=>W/2+(x-S.pos.x)*sc, pz=z=>H/2+(z-S.pos.z)*sc;
 mm.lineCap='round';
 for(const [w,major,pts] of city.roads){
  if(w<6)continue;
  mm.strokeStyle=major?'rgba(255,220,130,.85)':'rgba(200,210,220,.4)';
  mm.lineWidth=major?3:1.6; mm.beginPath();
  pts.forEach((p,i)=>i?mm.lineTo(px(p[0]),pz(p[1])):mm.moveTo(px(p[0]),pz(p[1])));
  mm.stroke();
 }
 mm.strokeStyle='rgba(80,180,255,.9)'; mm.lineWidth=4;
 for(const pts of city.water){mm.beginPath();
  pts.forEach((p,i)=>i?mm.lineTo(px(p[0]),pz(p[1])):mm.moveTo(px(p[0]),pz(p[1])));mm.stroke();}
 for(const d of DESTS){const x=px(d.pos.x),y=pz(d.pos.z);
  if(x<-10||x>W+10||y<-10||y>H+10)continue;
  mm.fillStyle=S.stamps.has(d.name)?'#fbbf24':'#fff';
  mm.beginPath();mm.arc(x,y,5,0,7);mm.fill();
  mm.font='15px sans-serif';mm.fillText(d.icon,x+7,y+5);}
 if(S.route&&S.auto){mm.strokeStyle='#37e08b';mm.lineWidth=3.4;mm.beginPath();
  mm.moveTo(W/2,H/2);
  for(let i=S.routeIdx;i<S.route.length;i++)mm.lineTo(px(S.route[i].x),pz(S.route[i].z));
  mm.stroke();}
 else if(S.dest){mm.strokeStyle='rgba(55,224,139,.75)';mm.lineWidth=3;mm.setLineDash([7,6]);
  mm.beginPath();mm.moveTo(W/2,H/2);mm.lineTo(px(S.dest.pos.x),pz(S.dest.pos.z));mm.stroke();mm.setLineDash([]);}
 mm.save();mm.translate(W/2,H/2);mm.rotate(Math.atan2(Math.sin(S.heading),-Math.cos(S.heading))+Math.PI);
 mm.fillStyle='#37e08b';mm.beginPath();mm.moveTo(0,-13);mm.lineTo(8,10);mm.lineTo(-8,10);mm.closePath();mm.fill();
 mm.restore();
 mm.fillStyle='rgba(255,255,255,.85)';mm.font='700 17px sans-serif';mm.fillText('N',W-24,24);
}

// ---------- main loop ----------
const clock=new THREE.Clock();
let ledTimer=0,mmTimer=0,arriveCooldown=0;
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d;}
function step(dt){
 S.time+=dt;
 const pedal=keys.KeyW||keys.ArrowUp||touch.pedal;
 const brake=keys.KeyS||keys.ArrowDown||touch.brake;
 const left=keys.KeyA||keys.ArrowLeft||touch.left;
 const right=keys.KeyD||keys.ArrowRight||touch.right;
 let steer=(left?1:0)-(right?1:0);
 let throttle=pedal?1:0;
 if(S.auto){
  if(pedal||brake||left||right){S.auto=false;$('btnAuto').classList.remove('on');
   $('btnAuto').textContent='▶ AUTO';showRoute(null);}
  else if(S.route&&S.routeIdx<S.route.length){
   let target=S.route[S.routeIdx];
   while(target&&S.pos.distanceTo(target)<(S.routeIdx>=S.route.length-1?18:7)){
    S.routeIdx++; target=S.route[S.routeIdx];}
   if(!target){
    tourDestIdx++;
    if(tourDestIdx>=TOUR_ORDER.length){S.auto=false;$('btnAuto').classList.remove('on');
     $('btnAuto').textContent='▶ AUTO';showRoute(null);
     toast('🏁 광화문 도착!','AUTO 투어 완주 · 이제 자유롭게 달려봐');}
    else startAutoLeg();
   }else{
    // pure-pursuit: aim at a point a lookahead distance along the route
    let aim=target,acc=0;
    for(let i=S.routeIdx;i<S.route.length;i++){
     const p=S.route[i],d=i===S.routeIdx?S.pos.distanceTo(p):S.route[i-1].distanceTo(p);
     acc+=d; aim=p; if(acc>6+Math.abs(S.speed)*0.75)break;}
    let want=Math.atan2(aim.x-S.pos.x,aim.z-S.pos.z);
    for(const [pa,pd] of [[0,6],[0.45,5],[-0.45,5]]){
     const px=S.pos.x+Math.sin(S.heading+pa)*pd,pz=S.pos.z+Math.cos(S.heading+pa)*pd;
     if(hitsBuilding(px,pz,1.0)){want=S.heading+(pa>=0?-0.75:0.75);break;}}
    steer=clamp(angDiff(want,S.heading)*1.6,-1,1);
    const ad=Math.abs(angDiff(want,S.heading));
    throttle=ad>1.15?0.3:1;
    const cap=ad<0.25?11.5:(ad<0.55?6.8:(ad<1.0?4.2:2.6));
    if(S.speed>cap){throttle=0;S.speed-=4.5*dt;}
    if(Math.abs(S.speed)<0.45&&S.time>2)stuckTime+=dt; else stuckTime=0;
    if(stuckTime>1.3){reverseTime=0.95;stuckTime=0;}
    if(reverseTime>0){reverseTime-=dt;throttle=0;steer=-steer||0.8;
     S.speed-=7*dt;}
   }
  }
 }
 // ---- arcade bike physics ----
 // smooth the steering input so taps feather in/out instead of snapping
 const steerLambda=steer!==0?5.5:7.0;
 S.steer+=(steer-S.steer)*(1-Math.exp(-steerLambda*dt));
 if(Math.abs(S.steer)<0.002&&steer===0)S.steer=0;
 // target acceleration (m/s^2), then ease actual accel toward it (no jerk steps)
 const v=S.speed;
 let aTarget=0;
 if(throttle>0&&v<12.2)aTarget=throttle*3.1*(1-Math.max(v,0)/13.5);
 if(brake){
   if(v>0.35){aTarget=-4.6;S.brakeHold=0;}
   else{S.brakeHold+=dt;                       // brief stop before reversing
     aTarget=S.brakeHold>0.32?-1.7:0;}
 }else S.brakeHold=0;
 aTarget-=0.006*v*Math.abs(v);                  // aero drag (gentle)
 if(!throttle&&!brake)aTarget-=Math.sign(v)*Math.min(Math.abs(v)*2,0.32); // rolling
 aTarget-=S.steer*S.steer*Math.abs(v)*0.055*Math.sign(v||1); // cornering scrub
 S.accel+=(aTarget-S.accel)*(1-Math.exp(-4.2*dt));
 S.speed=clamp(v+S.accel*dt,-2.4,12.4);
 if(!throttle&&!brake&&Math.abs(S.speed)<0.06)S.speed=0;
 // steering: yaw rate falls with speed; no turning in place
 const sp=Math.abs(S.speed);
 const yawMax=clamp(5.4/(sp+3.4),0.40,1.02)*clamp(sp/1.4,0,1);
 const yawRate=S.steer*yawMax*Math.sign(S.speed||1);
 S.heading+=yawRate*dt;
 S.yawRate=yawRate;
 // jump
 if((keys.Space)&&S.y===0)S.vy=4.6;
 if(S.y>0||S.vy>0){S.y+=S.vy*dt;S.vy-=13*dt;if(S.y<=0){S.y=0;S.vy=0;}}
 // move with collision slide
 const vx=Math.sin(S.heading)*S.speed*dt, vz=Math.cos(S.heading)*S.speed*dt;
 const nx=S.pos.x+vx,nz=S.pos.z+vz;
 if(!hitsBuilding(nx,nz)){S.pos.x=nx;S.pos.z=nz;}
 else if(Math.abs(vx)>Math.abs(vz)*0.25&&!hitsBuilding(nx,S.pos.z)){S.pos.x=nx;S.speed*=Math.exp(-2.4*dt);}
 else if(Math.abs(vz)>Math.abs(vx)*0.25&&!hitsBuilding(S.pos.x,nz)){S.pos.z=nz;S.speed*=Math.exp(-2.4*dt);}
 else{S.speed*=Math.exp(-9*dt);if(Math.abs(S.speed)<1.4)S.speed=0;}
 S.pos.x=clamp(S.pos.x,-1560,1560); S.pos.z=clamp(S.pos.z,-1760,1760);
 S.dist+=Math.abs(S.speed)*dt;
 // bike transform + animation
 bike.position.set(S.pos.x,S.y,S.pos.z);
 bike.rotation.y=S.heading;
 // lean from actual lateral acceleration, capped ~18 degrees
 const leanTarget=-clamp(Math.atan2(Math.abs(S.speed)*(S.yawRate||0),9.8),0,0.32)*Math.sign(S.steer||1)*clamp(sp/2.5,0,1);
 bikeLean.rotation.z+=(leanTarget-bikeLean.rotation.z)*(1-Math.exp(-5*dt));
 const pitchTarget=S.y>0?-0.14:clamp(-S.accel*0.008,-0.03,0.045);
 bikeLean.rotation.x+=(pitchTarget-bikeLean.rotation.x)*(1-Math.exp(-4*dt));
 const wr=S.speed*dt/0.34;
 wheelF.userData.spin.rotation.x+=wr; wheelR.userData.spin.rotation.x+=wr;
 // pedalling only under power; cadence eases in/out, legs rest level when coasting
 const cadenceTarget=(throttle&&S.speed>-0.2)?1.6+Math.max(S.speed,0)*0.72:0;
 S.pedalRate+=(cadenceTarget-S.pedalRate)*(1-Math.exp(-3.5*dt));
 S.pedalPhase+=dt*S.pedalRate;
 const ph=S.pedalPhase, pedalAmt=clamp(S.pedalRate/3,0,1);
 crank.rotation.x=ph;
 legL.rotation.x=lerp(-0.25,Math.sin(ph)*0.75-0.25,pedalAmt);
 legR.rotation.x=lerp(-0.25,Math.sin(ph+Math.PI)*0.75-0.25,pedalAmt);
 shinL.rotation.x=lerp(0.55,0.55+Math.cos(ph)*0.55,pedalAmt);
 shinR.rotation.x=lerp(0.55,0.55+Math.cos(ph+Math.PI)*0.55,pedalAmt);
 bikeLean.position.y=Math.abs(Math.sin(ph))*0.02*pedalAmt;
 // camera: heading lags slightly so the bike turns inside the frame
 S.camHeading+=angDiff(S.heading,S.camHeading)*(1-Math.exp(-3.1*dt));
 const back=S.camMode===2?26:(portrait?9.6:7.4)+Math.abs(S.speed)*0.20;
 const height=S.camMode===2?17:(portrait?3.9:3.15)+lookPitch*6;
 let desired;
 if(S.camMode===1){ // rider view
  desired=new THREE.Vector3(S.pos.x+Math.sin(S.heading)*0.25,1.92+S.y,S.pos.z+Math.cos(S.heading)*0.25);
  camera.position.lerp(desired,1-Math.exp(-dt*22));
  const la=new THREE.Vector3(S.pos.x+Math.sin(S.heading+lookYaw)*24,1.6-lookPitch*6,S.pos.z+Math.cos(S.heading+lookYaw)*24);
  camera.lookAt(la); S.camLook=null;
 }else{
  const cy=S.camHeading+Math.PI+lookYaw;
  desired=new THREE.Vector3(S.pos.x+Math.sin(cy)*back,height+S.y,S.pos.z+Math.cos(cy)*back);
  for(let f=1;f>0.25&&hitsBuilding(desired.x,desired.z,1.2);f-=0.18){
   desired.x=S.pos.x+Math.sin(cy)*back*f; desired.z=S.pos.z+Math.cos(cy)*back*f;
   desired.y=Math.max(desired.y,height+ (1-f)*10);}
  camera.position.lerp(desired,1-Math.exp(-dt*4.6));
  const lookDist=4+Math.abs(S.speed)*0.35;
  const lookT=new THREE.Vector3(S.pos.x+Math.sin(S.camHeading)*lookDist,1.55+S.y,S.pos.z+Math.cos(S.camHeading)*lookDist);
  if(!S.camLook)S.camLook=lookT.clone();
  S.camLook.lerp(lookT,1-Math.exp(-dt*6.5));
  camera.lookAt(S.camLook);
 }
 camera.fov+=(baseFov+clamp(Math.abs(S.speed)-6,0,6)*1.5-camera.fov)*(1-Math.exp(-dt*2.6));
 camera.updateProjectionMatrix();
 if(!dragging)lookYaw+=(0-lookYaw)*(1-Math.exp(-dt*1.6));
 if(window.__treeFade)window.__treeFade();
 sky.position.copy(camera.position);
 waterTex.offset.y-=dt*0.045; waterTex.offset.x=Math.sin(S.time*0.4)*0.02;
 // sun shadow follows player
 sun.position.set(S.pos.x-420,620,S.pos.z+240); sun.target.position.copy(S.pos);
 // cars
 for(const c of cars){c.g.position.z+=c.dir*c.speed*dt;
  if(c.g.position.z>1350)c.g.position.z=-1350;
  if(c.g.position.z<-1350)c.g.position.z=1350;}
 // pedestrians wander + hop away from bike
 for(const p of peds){
  const d=p.g.position.distanceTo(S.pos);
  if(d<7){p.ang=Math.atan2(p.g.position.x-S.pos.x,p.g.position.z-S.pos.z);}
  else if(Math.random()<dt*0.14)p.ang+=(Math.random()-.5)*1.6;
  p.g.position.x+=Math.sin(p.ang)*p.speed*dt*(d<7?2.4:1);
  p.g.position.z+=Math.cos(p.ang)*p.speed*dt*(d<7?2.4:1);
  p.g.position.y=Math.abs(Math.sin(S.time*7+p.phase))*(d<7?0.34:0.07);
  p.g.rotation.y=p.ang;
 }
 // snow fall around camera
 if(snow.visible){const a=snowGeo.attributes.position.array;
  for(let i=0;i<SNOW;i++){a[i*3+1]-=dt*(5+ (i%5));a[i*3]+=Math.sin(S.time*1.6+i)*dt*2.2;
   if(a[i*3+1]<0)a[i*3+1]=70;}
  snowGeo.attributes.position.needsUpdate=true;
  snow.position.set(S.pos.x,0,S.pos.z);}
 // LED + beacon + water shimmer
 ledTimer+=dt; if(ledTimer>0.22){ledTimer=0;drawLED();}
 beacon.material.color.setHex(Math.sin(S.time*4)>0?0xff4444:0x771111);
 ring.scale.setScalar(1+Math.sin(S.time*3.2)*0.14);

 // HUD
 $('speedv').textContent=Math.round(Math.abs(S.speed)*3.6);
 if(S.dest){
  const dx=S.dest.pos.x-S.pos.x,dz=S.dest.pos.z-S.pos.z,dist=Math.hypot(dx,dz);
  const rel=angDiff(Math.atan2(dx,dz),S.heading);
  $('arrow').style.transform=`rotate(${-rel*180/Math.PI}deg)`;
  $('destdist').textContent=dist>=1000?(dist/1000).toFixed(2)+'km':Math.round(dist)+'m';
  arriveCooldown-=dt;
  if(dist<20&&arriveCooldown<=0){
   arriveCooldown=6;
   if(!S.stamps.has(S.dest.name)){S.stamps.add(S.dest.name);S.dest.el.classList.add('got');
    const left=DESTS.length-S.stamps.size;
    toast('★ '+S.dest.name+' 도착!',left?`스탬프 ${S.stamps.size}/${DESTS.length} · 다음 목적지를 골라봐`:'🎉 스탬프 전부 모았다! 서울 정복 완료');
    bell(); setTimeout(bell,220);
   }else toast('📍 '+S.dest.name+' 도착','이미 스탬프를 받은 곳이야');
  }
 }
 mmTimer+=dt; if(mmTimer>0.12){mmTimer=0;drawMinimap();}
 if(windGain)windGain.gain.value=clamp(Math.abs(S.speed)/13,0,1)*0.075;
}
let frames=0;
function loop(){requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),0.05);
 const n=Math.max(1,Math.ceil(dt/(1/60)));       // substep: same feel at low fps
 for(let i=0;i<n;i++)step(dt/n);
 renderer.render(scene,camera); frames++;}
// boot
setDest(DESTS[2],false); // 신세계 명동
{ const q=new URLSearchParams(location.search);
  if(q.get('night')==='1')setNight(true);
  if(q.get('tp')){const [la,lo,hd]=q.get('tp').split(',').map(Number);
   const p=LL(la,lo);S.pos.copy(p);if(!Number.isNaN(hd))S.heading=hd;
   S.camHeading=S.heading;S.camLook=null;S.steer=0;S.accel=0;camera.position.set(p.x-Math.sin(S.heading)*8,3.2,p.z-Math.cos(S.heading)*8);}
  if(q.get('speed'))S.speed=Number(q.get('speed'));
  if(q.get('auto')==='1')setTimeout(()=>$('btnAuto').click(),60);
}
toast('🚲 따릉이 대여 완료!','W 페달 · 목적지는 신세계 명동 🎄 · M 눌러 바꿀 수 있어');
document.getElementById('loading').style.display='none';
drawMinimap(); loop();
// test hooks
window.__game={S,DESTS,setDest,setNight,step,hitsBuilding,keys,renderer,scene,
 get frames(){return frames;},
 teleport(lat,lon,heading){const p=LL(lat,lon);S.pos.copy(p);if(heading!==undefined)S.heading=heading;S.speed=0;S.camHeading=S.heading;S.camLook=null;S.steer=0;S.accel=0;camera.position.set(p.x-Math.sin(S.heading)*8,3.2,p.z-Math.cos(S.heading)*8);}};
