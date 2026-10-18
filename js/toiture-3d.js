/* ═══════════════════════════════════════════════
   Maquette 3D — pose d'une couverture (tôle ondulée / bac acier)
   Three.js est chargé seulement quand la section approche de l'écran.
   ═══════════════════════════════════════════════ */
(function () {
const wrap = document.getElementById('t3dWrap');
if (!wrap) return;
const status = document.getElementById('t3dStatus');
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

const io = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) return;
  io.disconnect();
  const sc = document.createElement('script');
  sc.src = THREE_URL;
  sc.onload = start;
  sc.onerror = () => { status.textContent = "La 3D n'a pas pu se charger. Vérifiez votre connexion et rechargez la page."; };
  document.head.appendChild(sc);
}, { rootMargin: '400px 0px' });
io.observe(wrap);

function start() {
if(typeof THREE==='undefined'){status.textContent="La 3D n'a pas pu se charger. Vérifiez votre connexion et rechargez la page.";return;}
const V=THREE.Vector3;
let fail=false,ready=false;
window.addEventListener('error',e=>{if(fail||ready)return;fail=true;status.textContent='Un problème est survenu avec la maquette 3D. Rechargez la page.';});
let _s=1;function seed(n){_s=n>>>0;}
function rnd(){_s=(_s+0x6D2B79F5)>>>0;let t=_s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}

/* ---------- Scène ---------- */
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){fail=true;status.textContent="Votre navigateur ne permet pas d'afficher la 3D. Essayez avec un navigateur à jour.";return;}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();status.textContent='La 3D a été mise en pause par le navigateur. Rechargez la page pour la relancer.';});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(40,1,0.1,200);
const camT=new V(-1.8,4.1,0),camD=new V(-7.7,4.3,7.5);
function placeCam(){const k=Math.max(.85,1.15/camera.aspect);camera.position.copy(camT).addScaledVector(camD,k);camera.lookAt(camT);}
function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();placeCam();}
resize();window.addEventListener('resize',resize);
scene.add(new THREE.HemisphereLight(0xfff8ee,0x6f6a5c,0.6));
const sun=new THREE.DirectionalLight(0xfffaf0,1.0);sun.position.set(-9,15,8);sun.target.position.set(-2,4,0);scene.add(sun);scene.add(sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:45});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.02;

/* ---------- Textures ---------- */
const S=512;
function noiseGen(sd,n){seed(sd);const g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=rnd();const sm=t=>t*t*(3-2*t);
return(x,y)=>{x=((x%n)+n)%n;y=((y%n)+n)%n;const x0=Math.floor(x),y0=Math.floor(y),x1=(x0+1)%n,y1=(y0+1)%n,fx=sm(x-x0),fy=sm(y-y0);
const a=g[y0*n+x0],b=g[y0*n+x1],c=g[y1*n+x0],d=g[y1*n+x1];return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;};}
function fbm(N,x,y,o){let v=0,a=.5,f=1,t=0;for(let i=0;i<o;i++){v+=a*N(x*f,y*f);t+=a;a*=.5;f*=2;}return v/t;}
const cl=v=>v<0?0:v>1?1:v;
function tex(fn,rx,ry){const cv=document.createElement('canvas');cv.width=cv.height=S;const ctx=cv.getContext('2d');const im=ctx.createImageData(S,S),d=im.data,o=[0,0,0];
for(let y=0;y<S;y++)for(let x=0;x<S;x++){fn(x,y,o);const k=(y*S+x)*4;d[k]=o[0]*255;d[k+1]=o[1]*255;d[k+2]=o[2]*255;d[k+3]=255;}
ctx.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.repeat.set(rx||1,ry||1);return t;}
const TX={};
{seed(1);const N=noiseGen(11,32),N2=noiseGen(12,4);
TX.metal=tex((x,y,o)=>{const L=.94+(fbm(N,x/S*32,y/S*32,2)-.5)*.05+(fbm(N2,x/S*4,y/S*4,2)-.5)*.06+(rnd()-.5)*.02;o[0]=o[1]=o[2]=cl(L);},1,1);
const Nc=noiseGen(31,16);
TX.charp=tex((x,y,o)=>{const u=x/S,v=y/S;const s=.5+.5*Math.sin(u*60+fbm(Nc,u*4,v*12,3)*12);const L=.8+.2*s;o[0]=cl(.72*L);o[1]=cl(.55*L);o[2]=cl(.36*L);});}

/* ---------- Pan de toiture ---------- */
const W=7,hw=4,rise=2.4,H=3,p=Math.atan2(rise,hw),L=Math.hypot(hw,rise),ov=.35,c=Math.cos(p),s=Math.sin(p),LL=L+ov;
function panGroup(){const g=new THREE.Group();g.matrixAutoUpdate=false;const x=new V(0,0,1),y=new V(c,s,0),z=new V(-s,c,0),o=new V(-hw,H,-W/2);
g.matrix.makeBasis(x,y,z);g.matrix.setPosition(o.addScaledVector(y,-ov));return g;}
const charpMat=new THREE.MeshStandardMaterial({map:TX.charp,roughness:.85});
const steel=new THREE.MeshStandardMaterial({color:0xc4c8cc,metalness:.75,roughness:.3});
const epdm=new THREE.MeshStandardMaterial({color:0x1d1e20,roughness:.8});
const mousse=new THREE.MeshStandardMaterial({color:0x2a2b2d,roughness:1});
const COL={tole:0x8e3a2c,bac:0x4b5257};
const ZP=.15,HP=.08,ZS=ZP+HP; /* dessus des chevrons, hauteur des pannes, dessous de la couverture */

const C={
tole:{nom:'Tôle ondulée',sub:'pannes resserrées en rive, fixations en sommet d\'onde, rives, closoirs et faîtière crantée'},
bac:{nom:'Bac acier',sub:'toutes les nervures fixées sur chaque panne, rives, closoirs et faîtière'}};

/* ---------- Fiches ---------- */
const INFO={
tole:{titre:'La tôle ondulée',intro:"C'est la couverture la plus répandue à La Réunion : légère, rapide à poser et économique. En zone cyclonique, sa tenue au vent dépend avant tout de la qualité des fixations et de la charpente qui la porte.",
faits:[["Épaisseur","0,75 mm minimum en zone cyclonique"],["Profil","Onde de 76 × 18 mm"],["Pannes","≤ 0,80 m en partie courante, ≤ 0,40 m en bordure"],["Référence","Règles paracycloniques et recommandations « climat tropical »"]],
points:["Fixation en sommet d'onde, jamais en creux, avec cavalier, rondelle d'étanchéité EPDM et vis ou tirefond adapté à la panne.","Densité renforcée : une onde sur trois en partie courante, une onde sur deux en rive, à l'égout, au faîtage et aux recouvrements.","Pannes resserrées en bordure de toiture, là où l'arrachement par le vent est le plus fort.","Débord à l'égout limité à 10 cm sans renfort de charpente. Pas de débord latéral libre.","Faîtière crantée et closoirs en mousse pour fermer les ondes, accessoires fixés au moins tous les 30 cm.","En bord de mer, privilégier l'aluminium ou l'inox, plus résistants aux embruns."]},
bac:{titre:'Le bac acier',intro:"Tôle nervurée à profil trapézoïdal, le bac acier offre une grande rigidité et un rendu plus contemporain. Il couvre de grandes longueurs d'un seul tenant, sans recouvrement transversal.",
faits:[["Épaisseur","0,75 mm minimum en zone cyclonique"],["Largeur utile","Environ 1 m par plaque"],["Fixation","Toutes les nervures, sur chaque panne"],["Norme","DTU 40.35 + règles paracycloniques"]],
points:["En zone cyclonique, toutes les nervures sont fixées à chaque panne, en sommet de nervure.","Recouvrement latéral d'une nervure, posé dans le sens opposé aux vents dominants.","Pannes resserrées en rive, à l'égout et au faîtage.","Closoirs en mousse au profil du bac sous la faîtière, pour bloquer l'eau et les insectes.","Faîtière et bandes de rive fixées au moins tous les 30 cm."]}};
const infosBox=document.getElementById('t3dInfos');
function renderInfos(key){const f=INFO[key];
infosBox.innerHTML='<h3>'+f.titre+'</h3><p class="intro">'+f.intro+'</p><div class="faits">'+f.faits.map(x=>'<div class="fait"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div><ul>'+f.points.map(x=>'<li>'+x+'</li>').join('')+'</ul><p class="note">Valeurs indicatives : elles varient selon l\'exposition au vent, la région et le fabricant. Votre couvreur vous conseille au cas par cas.</p>';}

/* ---------- Animation ---------- */
let root=null,A=null,current='tole';
const dummy=new THREE.Object3D(),M4=new THREE.Matrix4();
function newAnim(){return{grows:[],drops:[],pops:[],sets:[],end:0,start:performance.now(),done:false};}
const ease=e=>1-Math.pow(1-e,3);
function step(){if(!A||A.done)return;const t=(performance.now()-A.start)/1000;
for(const g of A.grows){const e=Math.min(1,Math.max(0,(t-g.d)/g.dur));g.obj.scale[g.ax]=e>0?e:.0001;}
for(const d of A.drops){const e=Math.min(1,Math.max(0,(t-d.d)/(d.dur||.45)));const q=ease(e);d.obj.position.copy(d.base).addScaledVector(d.dir,1-q);d.obj.scale.setScalar(e>0?1:.0001);}
const touched=new Set();
for(const pp of A.pops){if(pp.ok)continue;const e=Math.min(1,Math.max(0,(t-pp.d)/.25));const q=ease(e);
dummy.position.set(pp.x,pp.y,pp.z+(1-q)*.12);dummy.rotation.set(0,0,(1-q)*6);if(e>0)dummy.scale.setScalar(1);else dummy.scale.setScalar(.0001);dummy.updateMatrix();
for(const im of pp.ims){im.setMatrixAt(pp.i,dummy.matrix);touched.add(im);}if(e>=1)pp.ok=1;}
touched.forEach(im=>im.instanceMatrix.needsUpdate=true);
if(t>A.end)A.done=true;}

/* ---------- Éléments communs ---------- */
function structure(g,pannesY,tP){
for(let x=.1;x<W;x+=.9){const ch=new THREE.Mesh(new THREE.BoxGeometry(.07,LL,.15),charpMat);ch.position.set(Math.min(x,W-.1),LL/2,.075);g.add(ch);}
pannesY.forEach((y,j)=>{const geo=new THREE.BoxGeometry(W+.06,.06,HP);geo.translate((W+.06)/2,0,0);
const pn=new THREE.Mesh(geo,charpMat);pn.position.set(-.03,y,ZP+HP/2);pn.scale.x=.0001;g.add(pn);A.grows.push({obj:pn,ax:'x',d:tP+j*.16,dur:.35});});
return tP+pannesY.length*.16+.4;}
function pannes(){const ys=[.05,.45];let y=.45+.8;const top=LL-.45;while(y<top-.25){ys.push(y);y+=.8;}ys.push(top,LL-.05);return ys;}
function screwSet(g,n){const head=new THREE.CylinderGeometry(.0065,.0065,.009,6);head.rotateX(Math.PI/2);head.translate(0,0,.009);
const wash=new THREE.CylinderGeometry(.011,.011,.004,16);wash.rotateX(Math.PI/2);wash.translate(0,0,.003);
const cav=new THREE.BoxGeometry(.024,.03,.005);cav.translate(0,0,.0005);
const ims=[new THREE.InstancedMesh(cav,steel,n),new THREE.InstancedMesh(wash,epdm,n),new THREE.InstancedMesh(head,steel,n)];
ims.forEach(im=>{for(let i=0;i<n;i++)im.setMatrixAt(i,M4.makeScale(.0001,.0001,.0001));g.add(im);});return ims;}

/* ---------- Tôle ondulée et bac acier ---------- */
function profileSheet(fz,w,len,seg){const geo=new THREE.PlaneGeometry(w,len,seg,1);const P=geo.attributes.position,U=geo.attributes.uv;
for(let i=0;i<P.count;i++){const x=P.getX(i)+w/2,y=P.getY(i)+len/2;P.setXYZ(i,x,y,fz(x));U.setXY(i,x,y);}geo.computeVertexNormals();return geo;}
function buildMetal(key){
const g=panGroup();root.add(g);const ys=pannes();
const tS=structure(g,ys,0);
const mat=new THREE.MeshStandardMaterial({map:TX.metal,color:COL[key],metalness:.28,roughness:.42,side:THREE.DoubleSide});
const y0=-.08,len=LL-.05-y0;
let fz,period,step,nUnit,crestsOf,amp,seg;
if(key==='tole'){const lam=.076;amp=.018;period=lam;nUnit=11;step=10*lam;fz=x=>amp/2*(1-Math.cos(2*Math.PI*x/lam));
crestsOf=n=>Array.from({length:n},(_,k)=>lam/2+k*lam);seg=10;}
else{const P=.25,top=.015,base=.04;amp=.035;period=P;nUnit=4;step=4*P;
fz=x=>{const u=((x%P)+P)%P,d=Math.min(u,P-u);return d<top?amp:d<base?amp*(base-d)/(base-top):(Math.abs(d-.09)<.004?.003:0);};
crestsOf=n=>Array.from({length:n+1},(_,k)=>k*P);seg=60;}
const sheets=[];for(let x0=-.03,i=0;x0<W+.03-.05;x0+=step,i++){let n=nUnit;const rem=(W+.03-x0)/period;if(rem<n)n=Math.ceil(rem);sheets.push({x0,n,i});}
const crestTotal=sheets.reduce((a,sh)=>a+crestsOf(sh.n).length,0);
const ims=screwSet(g,crestTotal*ys.length+200);let si=0;
const tSh=.55;
sheets.forEach((sh,i)=>{const w=sh.n*period+(key==='bac'?.0:0);
const geo=profileSheet(fz,w,len,sh.n*seg);const m=new THREE.Mesh(geo,mat);const zl=ZS+.003+i*.0016;
m.position.set(sh.x0,y0,zl);g.add(m);const d=tS+i*tSh;A.drops.push({obj:m,base:m.position.clone(),dir:new V(0,0,.7),d,dur:.5});m.scale.setScalar(.0001);
const cr=crestsOf(sh.n);const last=sheets.length-1;
ys.forEach((y,j)=>{const edgeRow=j<=1||j>=ys.length-2;
cr.forEach((cx,k)=>{let fix;
if(key==='bac'){fix=!(k===cr.length-1&&i<last);}
else{if(k===cr.length-1&&i<last)fix=false;else if(k===0&&i>0)fix=true;else{const edge=edgeRow||i===0||i===last;fix=k%(edge?2:3)===0||(k===cr.length-1&&i===last);}}
if(!fix||sh.x0+cx>W+.02)return;
A.pops.push({ims,i:si++,x:sh.x0+cx,y,z:zl+amp+.0005,d:d+.45+j*.05+k*.004});});});});
const tEnd=tS+sheets.length*tSh+.9;
/* rives */
for(const ed of [0,1]){const rv=new THREE.Group(),xe=ed?W+.035:-.035,sg=ed?1:-1;
const face=new THREE.Mesh(new THREE.BoxGeometry(.006,LL+.04,.13),mat);face.position.set(xe,LL/2-.02,ZS-.01);rv.add(face);
const fl=new THREE.Mesh(new THREE.BoxGeometry(.09,LL+.04,.006),mat);fl.position.set(xe-sg*.042,LL/2-.02,ZS+amp+.03);rv.add(fl);
const lip=new THREE.Mesh(new THREE.BoxGeometry(.006,LL+.04,.03),mat);lip.position.set(xe-sg*.084,LL/2-.02,ZS+amp+.016);rv.add(lip);
g.add(rv);A.drops.push({obj:rv,base:rv.position.clone(),dir:new V(0,0,.6),d:tEnd+ed*.25});rv.scale.setScalar(.0001);
for(let y=.15;y<LL-.05;y+=.3)A.pops.push({ims,i:si++,x:xe-sg*.042,y,z:ZS+amp+.033,d:tEnd+.5+ed*.25+y*.06});}
/* closoir mousse + faîtière */
const tF=tEnd+1.4;
const clo=new THREE.Mesh(profileSheet(x=>fz(x)+.002,W+.06,.06,Math.round((W+.06)/period)*seg/ (key==='tole'?1:1)),mousse);
clo.position.set(-.03,LL-.2,ZS+.012);clo.scale.z=1;g.add(clo);A.drops.push({obj:clo,base:clo.position.clone(),dir:new V(0,0,.4),d:tF});clo.scale.setScalar(.0001);
const ft=new THREE.Group();
const pl=new THREE.Mesh(new THREE.BoxGeometry(W+.1,.32,.006),mat);pl.position.set(W/2,LL-.1,ZS+amp+.03);ft.add(pl);
const roll=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,W+.1,16,1,false,0,Math.PI),mat);roll.rotation.z=Math.PI/2;roll.rotation.x=Math.PI/2;roll.position.set(W/2,LL+.06,ZS+amp+.03);ft.add(roll);
if(key==='tole'){const lam=period,nt=Math.floor((W+.08)/lam);const crG=new THREE.BoxGeometry(lam*.6,.035,.012);
for(let k=0;k<nt;k++){const t_=new THREE.Mesh(crG,mat);t_.position.set(-.04+lam/2+k*lam,LL-.27,ZS+amp+.022);ft.add(t_);}}
g.add(ft);A.drops.push({obj:ft,base:ft.position.clone(),dir:new V(0,.3,.6),d:tF+.5});ft.scale.setScalar(.0001);
for(let x=.1;x<W;x+=.3)A.pops.push({ims,i:si++,x,y:LL-.12,z:ZS+amp+.034,d:tF+1.1+x*.05});
A.end=tF+1.6+W*.05+.4;
return sheets.length;}

/* ---------- Construction ---------- */
function build(key){
seed(key==='tole'?501:502);
if(root){scene.remove(root);root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==charpMat&&o.material!==steel&&o.material!==epdm&&o.material!==mousse)[].concat(o.material).forEach(m=>m.dispose());});}
root=new THREE.Group();scene.add(root);A=newAnim();
const n=buildMetal(key);
root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
A.start=performance.now();current=key;
status.textContent=C[key].nom+' : '+C[key].sub+'. '+n+' plaques posées.';
renderInfos(key);
document.querySelectorAll('.toit3d [data-m]').forEach(bt=>bt.classList.toggle('actif',bt.dataset.m===key));}
document.querySelectorAll('.toit3d [data-m]').forEach(bt=>bt.onclick=()=>build(bt.dataset.m));
document.getElementById('t3dReplay').onclick=()=>build(current);
/* La pose démarre quand la maquette arrive à l'écran, et l'image n'est calculée
   que lorsqu'elle est visible (économie de batterie). */
let visible=false;
new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible&&!root){build('tole');ready=true;}},{threshold:.3}).observe(wrap);
(function loop(){requestAnimationFrame(loop);if(!visible)return;step();renderer.render(scene,camera);})();
}
})();
