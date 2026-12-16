import * as THREE from 'three';

// CITYORG — cidade low-poly independente. Sem terreno, vegetação ou cenário herdado.
export const SIZE = 300;
const HALF = SIZE / 2;
const mat = (color, extra={}) => new THREE.MeshStandardMaterial({color, roughness:0.88, flatShading:true, ...extra});
const palettes = [
  {wall:0xd6c8ae, dark:0x776c60, glass:0x345a68, roof:0x554d48, accent:0xd58a52},
  {wall:0xb9c5c2, dark:0x59696a, glass:0x274c5d, roof:0x424f53, accent:0xe0b45e},
  {wall:0xd9b8a0, dark:0x80665b, glass:0x315466, roof:0x574943, accent:0x9b5948},
  {wall:0xb8b3ca, dark:0x66627b, glass:0x2e5264, roof:0x48445b, accent:0xe1a66b},
  {wall:0xc7c9a9, dark:0x6c745c, glass:0x355764, roof:0x4d5548, accent:0xc47d56}
];
let seed=20261216;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function choose(a){return a[Math.floor(rand()*a.length)];}
function box(scene,x,y,z,w,h,d,material,rot=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y+h/2,z);m.rotation.y=rot;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function addCollider(list,x,z,w,d){list.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}

export class Cidade {
 constructor(scene){
  this.colliders=[]; this.spawn={x:0,z:118};
  const asphalt=mat(0x343b40), sidewalk=mat(0xb8b3a8), curb=mat(0x777d7c), line=mat(0xe7d7a2), wallMat=mat(0x777f82), wallTop=mat(0xb6b9b2);
  // Piso urbano fechado: um único plano, sem bioma externo.
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE),mat(0x454b4d));ground.rotation.x=-Math.PI/2;ground.position.set(0,-0.08,0);ground.receiveShadow=true;scene.add(ground);
  // Malha de ruas ortogonais: avenidas e quadras com calçadas.
  const roads=[-120,-60,0,60,120];
  for(const p of roads){
   box(scene,p,0.015,0,15,0.03,SIZE,asphalt);
   box(scene,0,0.016,p,SIZE,0.03,15,asphalt);
   for(let t=-142;t<145;t+=8){box(scene,p,0.035,t,0.22,0.018,3.2,line);box(scene,t,0.035,p,3.2,0.018,0.22,line);}
  }
  // Quadras e prédios. Volumes com base, corpo, recuos, marquises, janelas e telhados.
  const xs=[-90,-30,30,90], zs=[-90,-30,30,90];
  for(let ix=0;ix<4;ix++)for(let iz=0;iz<4;iz++){
   const cx=xs[ix],cz=zs[iz];
   // praça central compacta, pavimentada e inteiramente urbana
   if(ix===1&&iz===1){
    box(scene,cx,0.02,cz,34,0.04,34,mat(0x9b9d91));
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     const pl=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,2.8,6),mat(0x777d70));pl.position.set(cx+a*9,1.4,cz+b*9);scene.add(pl);
     const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,0),mat(0x63836c));crown.position.set(cx+a*9,3.9,cz+b*9);crown.castShadow=true;scene.add(crown);
    }
    continue;
   }
   const count=2+Math.floor(rand()*2);
   for(let n=0;n<count;n++){
    const w=12+rand()*12,d=12+rand()*12;
    const x=cx+(n-(count-1)/2)*17+(rand()-.5)*3,z=cz+(rand()-.5)*9;
    const pal=choose(palettes), floors=2+Math.floor(rand()*9), fh=3.1, h=floors*fh;
    // base comercial
    box(scene,x,0.04,z,w+1,3.2,d+1,mat(pal.dark));
    // fachada principal em corpo segmentado, com leve recuo no topo
    box(scene,x,3.2,z,w,h-3.2,d,mat(pal.wall));
    if(floors>=6){box(scene,x, h,z,w*.78,4,d*.82,mat(pal.wall));}
    // janelas individuais em grelha, em quatro fachadas; cada janela é geometria real
    const glass=mat(pal.glass,{metalness:.18,roughness:.28});
    const frame=mat(pal.dark);
    const levels=Math.max(1,floors-1), cols=Math.max(2,Math.floor(w/3.1));
    for(let f=0;f<levels;f++)for(let c=0;c<cols;c++){
      const wx=x-w/2+1.7+c*((w-3.4)/(cols-1)), yy=4.0+f*fh;
      box(scene,wx,yy,z+d/2+.035,.95,1.45,.08,glass);
      box(scene,wx,yy-.12,z+d/2+.09,1.12,.12,.09,frame);
      if(rand()<.25)box(scene,wx,yy+1.55,z+d/2+.12,1.18,.12,.28,mat(pal.accent));
      box(scene,wx,yy,z-d/2-.035,.95,1.45,.08,glass);
      for(const side of [-1,1]){
       const wz=z+side*(d/2+.035);
       box(scene,x+w/2+.035,yy,wz,.08,1.45,.95,glass);
       box(scene,x-w/2-.035,yy,wz,.08,1.45,.95,glass);
      }
    }
    // sacadas e marquises geométricas
    for(let f=1;f<levels;f++)if(rand()<.7){
      const yy=3.4+f*fh;
      box(scene,x,yy,z+d/2+.65,w*.72,.22,1.3,mat(pal.accent));
      box(scene,x,yy+.55,z+d/2+1.22,w*.72,.08,.08,frame);
    }
    box(scene,x,h+0.12,z,w+.5,.25,d+.5,mat(pal.roof));
    // caixas técnicas e claraboias
    if(rand()<.75)box(scene,x+(rand()-.5)*w*.35,h+.35,z+(rand()-.5)*d*.35,2.4,.45,2.4,mat(0x777b78));
    // letreiro comercial
    box(scene,x,2.4,z+d/2+.13,w*.58,.55,.22,mat(pal.accent,{emissive:pal.accent,emissiveIntensity:.12}));
    addCollider(this.colliders,x,z,w+1.4,d+1.4);
   }
  }
  // Muros contínuos com portões nos quatro lados: limite visual e colisão física.
  const wallH=7, thick=3;
  box(scene,0,0,-HALF+thick/2,SIZE,wallH,thick,wallMat);
  box(scene,0,0, HALF-thick/2,SIZE,wallH,thick,wallMat);
  box(scene,-HALF+thick/2,0,0,thick,wallH,SIZE,wallMat);
  box(scene, HALF-thick/2,0,0,thick,wallH,SIZE,wallMat);
  // Faixa superior contrastante dos muros
  box(scene,0,wallH,-HALF+thick/2,SIZE,.45,thick+0.4,wallTop);
  box(scene,0,wallH, HALF-thick/2,SIZE,.45,thick+0.4,wallTop);
  box(scene,-HALF+thick/2,wallH,0,thick+0.4,.45,SIZE,wallTop);
  box(scene, HALF-thick/2,wallH,0,thick+0.4,.45,SIZE,wallTop);
  // colisão periférica e faixa interna de calçada
  this.colliders.push({x0:-150,x1:150,z0:-150,z1:-147},{x0:-150,x1:150,z0:147,z1:150},{x0:-150,x1:-147,z0:-150,z1:150},{x0:147,x1:150,z0:-150,z1:150});
  // postes de iluminação low-poly nas esquinas
  const poleMat=mat(0x333b3d), bulb=mat(0xffdf9b,{emissive:0xffbd62,emissiveIntensity:1.1});
  for(const x of roads)for(const z of roads)for(const sx of [-1,1])for(const sz of [-1,1]){
   const px=x+sx*10,pz=z+sz*10;if(Math.abs(px)>140||Math.abs(pz)>140)continue;
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,6,6),poleMat);pole.position.set(px,3,pz);pole.castShadow=true;scene.add(pole);
   const arm=box(scene,px+sx*.8,6,pz,.16,.16,1.8,poleMat);arm.rotation.y=sx*Math.PI/2;
   const light=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),bulb);light.position.set(px+sx*1.2,5.8,pz);scene.add(light);
  }
 }
 colide(x,z,r=.65){return this.colliders.some(c=>x+r>c.x0&&x-r<c.x1&&z+r>c.z0&&z-r<c.z1);}
}
