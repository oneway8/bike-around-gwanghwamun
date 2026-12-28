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
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.06;
document.getElementById('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9fc8e8);
scene.fog=new THREE.Fog(0x9fc8e8,500,2800);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,7000);
const sun=new THREE.DirectionalLight(0xfff2dd,2.7);
sun.position.set(-700,950,400); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-280,right:280,top:280,bottom:-280,far:3000});
sun.shadow.bias=-0.0004;
scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6b7a5e,0.95); scene.add(hemi);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function ctex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;

// ---------- ground / backdrop ----------
const groundMat=new THREE.MeshLambertMaterial({color:0x7d8a72});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(4600,4600),groundMat);
ground.rotation.x=-Math.PI/2; ground.position.y=-0.08; ground.receiveShadow=true; scene.add(ground);
function flatRect(cx,cz,w,d,color,y=0.01){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({color}));m.rotation.x=-Math.PI/2;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
const sq=LL(37.5723,126.9769); const plazaM=flatRect(sq.x,sq.z,92,640,0xb8b2a4);
const lawnP=LL(37.5657,126.9775); const lawnM=flatRect(lawnP.x,lawnP.z,95,80,0x5f9e4e,0.012);
const cgP=LL(37.5690,126.9786); flatRect(cgP.x,cgP.z,64,48,0xa8a294);
const namsan=LL(37.5512,126.9882);
const hillMat=new THREE.MeshLambertMaterial({color:0x4d7050});
const hill=new THREE.Mesh(new THREE.ConeGeometry(580,270,42),hillMat);
hill.position.set(namsan.x,122,namsan.z); scene.add(hill);
let beacon;
{ const g=new THREE.Group(); const mat=new THREE.MeshLambertMaterial({color:0xe8e4da});
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.2,125,10),mat); shaft.position.y=62;
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(11.5,8,21,12),new THREE.MeshLambertMaterial({color:0xd8d2c4})); pod.position.y=131;
  const spire=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.7,46,8),mat); spire.position.y=164;
  beacon=new THREE.Mesh(new THREE.SphereGeometry(2.4,10,10),new THREE.MeshBasicMaterial({color:0xff4444})); beacon.position.y=188;
  g.add(shaft,pod,spire,beacon); g.position.set(namsan.x,255,namsan.z); scene.add(g); }
const bukak=LL(37.5935,126.9770);
const hill2=new THREE.Mesh(new THREE.ConeGeometry(980,350,42),new THREE.MeshLambertMaterial({color:0x57755a}));
hill2.position.set(bukak.x,155,bukak.z); scene.add(hill2);
const inwang=LL(37.5800,126.9500);
const hill3=new THREE.Mesh(new THREE.ConeGeometry(760,300,42),new THREE.MeshLambertMaterial({color:0x516f55}));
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
const PALETTE=[0xcbb9a0,0xb8c0c8,0xd8cfc0,0xa8b4bc,0xc4a888,0xe0d8cc,0x9fb2c4,0xc9c2b4,0xb09880,0xd4dde4,0xe6e0d4,0xaebfc9]
 .map(c=>new THREE.Color(c));
const buildingUniforms={uNight:{value:0},uSunDir:{value:new THREE.Vector3(-0.5,0.75,0.3).normalize()}};
const buildingMat=new THREE.ShaderMaterial({
 uniforms:buildingUniforms, fog:false,
 vertexShader:`attribute vec3 color; varying vec3 vC; varying vec3 vN; varying vec3 vW;
  void main(){vC=color; vN=normalize(mat3(modelMatrix)*normal);
   vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz;
   gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`varying vec3 vC; varying vec3 vN; varying vec3 vW;
  uniform float uNight; uniform vec3 uSunDir;
  float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
   float diff=max(dot(normalize(vN),uSunDir),0.0);
   vec3 col=vC*(mix(0.52,0.30,uNight)+mix(0.62,0.10,uNight)*diff);
   if(abs(vN.y)<0.5 && vW.y>2.2){
     float u=(abs(vN.x)>abs(vN.z))? vW.z : vW.x;
     vec2 cell=vec2(floor(u/2.7),floor(vW.y/3.1));
     vec2 f=vec2(fract(u/2.7),fract(vW.y/3.1));
     float win=step(0.22,f.x)*step(f.x,0.78)*step(0.28,f.y)*step(f.y,0.82);
     float r=h21(cell+floor(vW.xz/97.0));
     vec3 dayWin=mix(vec3(0.16,0.24,0.34),vec3(0.45,0.58,0.68),r);
     vec3 nightWin=(r>0.42)? mix(vec3(1.0,0.78,0.42),vec3(0.75,0.86,1.0),step(0.8,r))*1.25 : vec3(0.05,0.07,0.12);
     col=mix(col,mix(dayWin,nightWin,uNight),win*0.92);
   }
   float fogF=smoothstep(500.0,2800.0,length(vW.xz-cameraPosition.xz));
   vec3 fogC=mix(vec3(0.62,0.78,0.91),vec3(0.04,0.07,0.14),uNight);
   gl_FragColor=vec4(mix(col,fogC,fogF),1.0);
  }`});
const colliders=[]; // {pts:[x,z...], minx,maxx,minz,maxz}
{
 const pos=[],nor=[],col=[];
 const pushTri=(a,b,c,n,cc)=>{for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);col.push(cc.r,cc.g,cc.b);}};
 for(const [h,pts] of city.buildings){
  let cx=0,cz=0; for(const p of pts){cx+=p[0];cz+=p[1];} cx/=pts.length; cz/=pts.length;
  const base=PALETTE[Math.floor(hash(cx,cz)*PALETTE.length)].clone();
  base.offsetHSL(0,0,(hash(cz,cx)-.5)*0.07);
  const roof=base.clone().multiplyScalar(0.62);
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
// roads
const roadMat=new THREE.MeshLambertMaterial({color:0x343a42,side:THREE.DoubleSide});
const pathMat=new THREE.MeshLambertMaterial({color:0x8f8a7c,side:THREE.DoubleSide});
{
 const rp=[],pp=[],dash=[];
 const ribbon=(pts,w,y,arr)=>{
  for(let i=0;i<pts.length-1;i++){
   const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz); if(len<0.5)continue;
   const nx=-dz/len*w/2,nz=dx/len*w/2;
   arr.push(x1+nx,y,z1+nz, x1-nx,y,z1-nz, x2+nx,y,z2+nz, x1-nx,y,z1-nz, x2-nx,y,z2-nz, x2+nx,y,z2+nz);
  }};
 for(const [w,major,pts] of city.roads){
  ribbon(pts,w,0.02,w<=3?pp:rp);
  if(major) for(let i=0;i<pts.length-1;i++){
   const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const len=Math.hypot(x2-x1,z2-z1),n=Math.floor(len/9);
   for(let k=0;k<n;k++){const t0=(k*9+1)/len,t1=(k*9+4.5)/len;
    dash.push(lerp(x1,x2,t0),0.045,lerp(z1,z2,t0),lerp(x1,x2,t1),0.045,lerp(z1,z2,t1));}
  }
 }
 const mk=(arr,mat)=>{const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3)); g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat); m.receiveShadow=true; scene.add(m); return m;};
 mk(rp,roadMat); mk(pp,pathMat);
 const dg=new THREE.BufferGeometry(); dg.setAttribute('position',new THREE.Float32BufferAttribute(dash,3));
 scene.add(new THREE.LineSegments(dg,new THREE.LineBasicMaterial({color:0xf5d76e,transparent:true,opacity:.85})));
}
// Cheonggyecheon water
const waterMat=new THREE.MeshLambertMaterial({color:0x2e7fb8,transparent:true,opacity:.92,side:THREE.DoubleSide});
{
 const wp=[];
 for(const pts of city.water) for(let i=0;i<pts.length-1;i++){
  const [x1,z1]=pts[i],[x2,z2]=pts[i+1]; const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz); if(len<0.5)continue;
  const nx=-dz/len*7,nz=dx/len*7;
  wp.push(x1+nx,-0.55,z1+nz, x1-nx,-0.55,z1-nz, x2+nx,-0.55,z2+nz, x1-nx,-0.55,z1-nz, x2-nx,-0.55,z2-nz, x2+nx,-0.55,z2+nz);
 }
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(wp,3)); g.computeVertexNormals();
 scene.add(new THREE.Mesh(g,waterMat));
}

// ---------- landmarks (hand-modeled) ----------
const M={
 stone:new THREE.MeshLambertMaterial({color:0xb9b0a0}),
 stoneD:new THREE.MeshLambertMaterial({color:0x8d8474}),
 tile:new THREE.MeshLambertMaterial({color:0x3a4149}),
 tileR:new THREE.MeshLambertMaterial({color:0x4a3f3a}),
 red:new THREE.MeshLambertMaterial({color:0xa83a2e}),
 green:new THREE.MeshLambertMaterial({color:0x2e6b5e}),
 beige:new THREE.MeshLambertMaterial({color:0xe3d5b8}),
 bronze:new THREE.MeshLambertMaterial({color:0x6e5a33}),
 gold:new THREE.MeshLambertMaterial({color:0xc9a227}),
 dark:new THREE.MeshLambertMaterial({color:0x22262c}),
 white:new THREE.MeshLambertMaterial({color:0xf2efe8}),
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
const dancheongTex=ctex(512,64,(g,w,h)=>{g.fillStyle='#2e6b5e';g.fillRect(0,0,w,h);
 const cols=['#c0392b','#e67e22','#f1c40f','#ecf0f1','#2980b9'];
 for(let x=0;x<w;x+=32){g.fillStyle=cols[(x/32)%5];g.beginPath();g.arc(x+16,32,12,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(x+16,32,5,0,7);g.fill();}});
dancheongTex.wrapS=THREE.RepeatWrapping;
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
 g.add(box(38*scale,5.2*scale,11.4*scale,new THREE.MeshLambertMaterial({color:0x7a4a38}),0,15.8*scale,0));
 const r1=giwaRoof(46*scale,17*scale,5.5*scale); r1.position.y=18.4*scale; g.add(r1);
 // upper pavilion
 g.add(box(30*scale,4.6*scale,9.5*scale,new THREE.MeshLambertMaterial({color:0x7a4a38}),0,25.6*scale,0));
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
  g.add(box(40,10,24,new THREE.MeshLambertMaterial({color:0x8a5540}),0,9,0));
  const r=giwaRoof(50,32,9); r.position.y=14; g.add(r);
  g.position.copy(p); scene.add(g); }
// Seoul Station (old building + dome)
{ const p=LL(37.55650,126.97070); const g=new THREE.Group();
  const facade=ctex(1024,384,(c,w,h)=>{c.fillStyle='#e3d5b8';c.fillRect(0,0,w,h);
   c.fillStyle='#c9b48c'; c.fillRect(0,h-40,w,40);
   for(let i=0;i<11;i++){const x=40+i*88;c.fillStyle='#4a4238';
     c.beginPath();c.arc(x+28,120,28,Math.PI,0);c.fill();c.fillRect(x,120,56,150);}
   c.fillStyle='#8a7a5c';c.fillRect(0,52,w,14);});
  const main=new THREE.Mesh(new THREE.BoxGeometry(96,26,30),
    [M.beige,M.beige,M.beige,M.beige,new THREE.MeshLambertMaterial({map:facade}),M.beige]);
  main.position.y=13; main.castShadow=true; g.add(main);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(15,24,14,0,Math.PI*2,0,Math.PI/2),M.green);
  dome.position.y=26; dome.scale.y=1.25; dome.castShadow=true; g.add(dome);
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(15,15,6,24),M.beige); drum.position.y=26; g.add(drum);
  const spire=new THREE.Mesh(new THREE.CylinderGeometry(.4,2,13,8),M.green); spire.position.y=50; g.add(spire);
  for(const s of[-1,1]){const wing=box(34,17,26,M.beige,s*63,8.5,0);g.add(wing);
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
  const brick=new THREE.MeshLambertMaterial({color:0x9a6a58});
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
  const glass=new THREE.Mesh(new THREE.BoxGeometry(88,52,26),
    new THREE.MeshLambertMaterial({color:0x7fb2d9,transparent:true,opacity:.88}));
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
    if(!hitsBuilding(x,z,1.2)) treePts.push([x,z]);}}
 }
}
{
 const trunkG=new THREE.CylinderGeometry(.22,.3,3.2,6);
 const crownG=new THREE.IcosahedronGeometry(1.75,1);
 const trunkM=new THREE.MeshLambertMaterial({color:0x6b4a33});
 const crownM=new THREE.MeshLambertMaterial({color:0x4e7d3a});
 const trunks=new THREE.InstancedMesh(trunkG,trunkM,treePts.length);
 const crowns=new THREE.InstancedMesh(crownG,crownM,treePts.length);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
 treePts.forEach(([x,z],i)=>{const s=.8+hash(x,z)*.7;
  e.set(0,hash(z,x)*6.28,0); q.setFromEuler(e);
  m4.compose(new THREE.Vector3(x,1.6*s,z),q,new THREE.Vector3(s,s,s)); trunks.setMatrixAt(i,m4);
  m4.compose(new THREE.Vector3(x,(3.2+1.7)*s,z),q,new THREE.Vector3(s,s*1.12,s)); crowns.setMatrixAt(i,m4);});
 trunks.castShadow=crowns.castShadow=true;
 scene.add(trunks,crowns);
 window.__crowns=crowns;
}
// lamps (glow points at night)
let lampPts;
{
 const pts=treePts.filter((_,i)=>i%2===0);
 const pos=new Float32Array(pts.length*3);
 pts.forEach(([x,z],i)=>{pos[i*3]=x;pos[i*3+1]=6.4;pos[i*3+2]=z;});
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 lampPts=new THREE.Points(g,new THREE.PointsMaterial({color:0xffd9a0,size:2.6,sizeAttenuation:true,
   transparent:true,opacity:0,depthWrite:false}));
 scene.add(lampPts);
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
  g.add(box(1.9,.62,4.4,new THREE.MeshLambertMaterial({color:c}),0,.62,0));
  g.add(box(1.7,.58,2.3,new THREE.MeshLambertMaterial({color:0x1c2733}),0,1.18,-.15));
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
 const green=new THREE.MeshLambertMaterial({color:0x1db954});
 const frameM=new THREE.MeshLambertMaterial({color:0xf4f6f4});
 const tireM=new THREE.MeshLambertMaterial({color:0x22262c});
 const mkWheel=()=>{const g=new THREE.Group();
  const tire=new THREE.Mesh(new THREE.TorusGeometry(.34,.045,10,28),tireM); tire.castShadow=true; g.add(tire);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.30,.022,8,28),green); g.add(rim);
  for(let i=0;i<6;i++){const sp=box(.02,.58,.02,new THREE.MeshLambertMaterial({color:0xc8ccd2}));
    sp.rotation.z=i*Math.PI/6; g.add(sp);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.09,10),green);
  hub.rotation.x=Math.PI/2; g.add(hub);
  g.rotation.y=Math.PI/2; return g;};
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
 const shirtM=new THREE.MeshLambertMaterial({map:plaid});
 const skinM=new THREE.MeshLambertMaterial({color:0xf0c8a0});
 const pantsM=new THREE.MeshLambertMaterial({color:0x2e3d54});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.21,.42,4,10),shirtM);
 torso.position.set(0,1.42,-.18); torso.rotation.x=.42; torso.castShadow=true; bikeLean.add(torso);
 const headM=new THREE.Mesh(new THREE.SphereGeometry(.165,16,14),skinM);
 headM.position.set(0,1.86,.02); headM.castShadow=true; bikeLean.add(headM);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.175,16,10,0,Math.PI*2,0,Math.PI/2.4),
   new THREE.MeshLambertMaterial({color:0x1db954}));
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
const startPos=LL(37.5565,126.9738);
const S={pos:startPos.clone(),heading:2.0,speed:0,vy:0,y:0,pedalPhase:0,
 dest:null,auto:false,route:null,routeIdx:0,night:false,camMode:0,stamps:new Set(),dist:0,time:0};
bike.position.copy(S.pos);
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
 scene.background.set(on?0x0a1428:0x9fc8e8);
 scene.fog.color.set(on?0x0a1428:0x9fc8e8);
 sun.intensity=on?0.35:2.7; sun.color.set(on?0x9db8e8:0xfff2dd);
 hemi.intensity=on?0.32:0.95;
 groundMat.color.set(on?0xdfe6ee:0x7d8a72);
 roadMat.color.set(on?0x565d68:0x3c4148);
 plazaM.material.color.set(on?0xe8ecf2:0xb8b2a4);
 lawnM.material.color.set(on?0xcfe0d8:0x5f9e4e);
 hillMat.color.set(on?0x39506b:0x4d7050);
 lampPts.material.opacity=on?0.95:0;
 snow.visible=on; clouds.visible=!on;
 renderer.toneMappingExposure=on?1.15:1.06;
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
const touch={};
document.querySelectorAll('.tbtn').forEach(el=>{
 const k=el.dataset.k;
 const on=e=>{e.preventDefault();touch[k]=true;};
 const off=e=>{e.preventDefault();touch[k]=false;};
 el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);
 el.addEventListener('pointerleave',off);el.addEventListener('pointercancel',off);
});
let lookYaw=0,lookPitch=0,dragging=false,lastPX=0,lastPY=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastPX=e.clientX;lastPY=e.clientY;});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(!dragging)return;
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
   while(target&&S.pos.distanceTo(target)<(S.routeIdx>=S.route.length-1?18:11)){
    S.routeIdx++; target=S.route[S.routeIdx];}
   if(!target){
    tourDestIdx++;
    if(tourDestIdx>=TOUR_ORDER.length){S.auto=false;$('btnAuto').classList.remove('on');
     $('btnAuto').textContent='▶ AUTO';showRoute(null);
     toast('🏁 광화문 도착!','AUTO 투어 완주 · 이제 자유롭게 달려봐');}
    else startAutoLeg();
   }else{
    let want=Math.atan2(target.x-S.pos.x,target.z-S.pos.z);
    for(const [pa,pd] of [[0,7],[0.5,6],[-0.5,6]]){
     const px=S.pos.x+Math.sin(S.heading+pa)*pd,pz=S.pos.z+Math.cos(S.heading+pa)*pd;
     if(hitsBuilding(px,pz,1.0)){want=S.heading+(pa>=0?-0.9:0.9);break;}}
    steer=clamp(angDiff(want,S.heading)*1.7,-1,1);
    const ad=Math.abs(angDiff(want,S.heading));
    throttle=ad>1.15?0.3:1;
    const cap=ad<0.35?13.5:(ad<0.8?8.5:4.8);
    if(S.speed>cap){throttle=0;S.speed-=6*dt;}
    if(Math.abs(S.speed)<0.45&&S.time>2)stuckTime+=dt; else stuckTime=0;
    if(stuckTime>1.3){reverseTime=0.95;stuckTime=0;}
    if(reverseTime>0){reverseTime-=dt;throttle=0;steer=-steer||0.8;
     S.speed-=7*dt;}
   }
  }
 }
 // speed physics (m/s, max ~13 = 47km/h downhill-feel arcade)
 if(throttle)S.speed+= (S.speed<7?5.2:3.0)*dt;
 if(brake)S.speed-= (S.speed>0.4?9:3.2)*dt;
 S.speed-=S.speed*0.32*dt;                       // drag / rolling
 if(!throttle&&!brake)S.speed-=Math.sign(S.speed)*Math.min(Math.abs(S.speed),0.55*dt);
 S.speed=clamp(S.speed,-3.2,13.5);
 // steering: sharper at low speed, stable at high speed
 const steerRate=steer*clamp(2.3-Math.abs(S.speed)*0.11,0.85,2.3)*clamp(Math.abs(S.speed)/2.2,0,1);
 S.heading+=steerRate*dt*Math.sign(S.speed||1);
 // jump
 if((keys.Space)&&S.y===0)S.vy=4.6;
 if(S.y>0||S.vy>0){S.y+=S.vy*dt;S.vy-=13*dt;if(S.y<=0){S.y=0;S.vy=0;}}
 // move with collision slide
 const vx=Math.sin(S.heading)*S.speed*dt, vz=Math.cos(S.heading)*S.speed*dt;
 const nx=S.pos.x+vx,nz=S.pos.z+vz;
 if(!hitsBuilding(nx,nz)){S.pos.x=nx;S.pos.z=nz;}
 else if(!hitsBuilding(nx,S.pos.z)){S.pos.x=nx;S.speed*=0.82;}
 else if(!hitsBuilding(S.pos.x,nz)){S.pos.z=nz;S.speed*=0.82;}
 else S.speed*=-0.22;
 S.pos.x=clamp(S.pos.x,-1560,1560); S.pos.z=clamp(S.pos.z,-1760,1760);
 S.dist+=Math.abs(S.speed)*dt;
 // bike transform + animation
 bike.position.set(S.pos.x,S.y,S.pos.z);
 bike.rotation.y=S.heading;
 bikeLean.rotation.z=lerp(bikeLean.rotation.z,-steer*clamp(Math.abs(S.speed)/9,0,1)*0.42,dt*7);
 bikeLean.rotation.x=S.y>0?-0.14:0;
 const wr=S.speed*dt/0.34;
 wheelF.rotation.x+=wr; wheelR.rotation.x+=wr;
 if(throttle||Math.abs(S.speed)>0.5)S.pedalPhase+=dt*(2.2+Math.abs(S.speed)*0.85);
 const ph=S.pedalPhase;
 crank.rotation.x=ph;
 legL.rotation.x=Math.sin(ph)*0.75-0.25; legR.rotation.x=Math.sin(ph+Math.PI)*0.75-0.25;
 shinL.rotation.x=0.55+Math.cos(ph)*0.55; shinR.rotation.x=0.55+Math.cos(ph+Math.PI)*0.55;
 bikeLean.position.y=Math.abs(Math.sin(ph))*0.022*(Math.abs(S.speed)>0.5?1:0);
 // camera
 const back=S.camMode===2?26:9.5+Math.abs(S.speed)*0.42;
 const height=S.camMode===2?17:4.3+lookPitch*7;
 let desired;
 if(S.camMode===1){ // rider view
  desired=new THREE.Vector3(S.pos.x+Math.sin(S.heading)*0.25,1.92+S.y,S.pos.z+Math.cos(S.heading)*0.25);
  camera.position.lerp(desired,1-Math.exp(-dt*22));
  const la=new THREE.Vector3(S.pos.x+Math.sin(S.heading+lookYaw)*24,1.6-lookPitch*6,S.pos.z+Math.cos(S.heading+lookYaw)*24);
  camera.lookAt(la);
 }else{
  const cy=S.heading+Math.PI+lookYaw;
  desired=new THREE.Vector3(S.pos.x+Math.sin(cy)*back,height+S.y,S.pos.z+Math.cos(cy)*back);
  for(let f=1;f>0.25&&hitsBuilding(desired.x,desired.z,1.2);f-=0.18){
   desired.x=S.pos.x+Math.sin(cy)*back*f; desired.z=S.pos.z+Math.cos(cy)*back*f;
   desired.y=Math.max(desired.y,height+ (1-f)*10);}
  camera.position.lerp(desired,1-Math.exp(-dt*3.6));
  camera.lookAt(S.pos.x+Math.sin(S.heading)*7,1.7+S.y,S.pos.z+Math.cos(S.heading)*7);
 }
 camera.fov=lerp(camera.fov,62+clamp(Math.abs(S.speed)-7,0,7)*1.7,dt*3);
 camera.updateProjectionMatrix();
 if(!dragging)lookYaw=lerp(lookYaw,0,dt*1.4);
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
 waterMat.color.offsetHSL(0,0,Math.sin(S.time*2.1)*0.0006);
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
 step(dt); renderer.render(scene,camera); frames++;}
// boot
setDest(DESTS[2],false); // 신세계 명동
toast('🚲 따릉이 대여 완료!','W 페달 · 목적지는 신세계 명동 🎄 · M 눌러 바꿀 수 있어');
document.getElementById('loading').style.display='none';
drawMinimap(); loop();
// test hooks
window.__game={S,DESTS,setDest,setNight,step,hitsBuilding,
 get frames(){return frames;},
 teleport(lat,lon,heading){const p=LL(lat,lon);S.pos.copy(p);if(heading!==undefined)S.heading=heading;S.speed=0;camera.position.set(p.x-Math.sin(S.heading)*11,5,p.z-Math.cos(S.heading)*11);}};
