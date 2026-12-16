import * as THREE from 'three';
import { Cidade } from './cityorg.js?v=cityorg2';
const hud=document.querySelector('#hud');
const renderer=new THREE.WebGPURenderer({antialias:true,powerPreference:'high-performance'});
try{await renderer.init();}catch(e){hud.textContent='Falha ao iniciar os gráficos: '+e.message;throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc8d5);scene.fog=new THREE.Fog(0x9fc8d5,180,430);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,600);camera.rotation.order='YXZ';
scene.add(new THREE.HemisphereLight(0xe5f3ff,0x59636a,2.0));
const sun=new THREE.DirectionalLight(0xfff0d6,2.1);sun.position.set(-100,180,90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;scene.add(sun);
const city=new Cidade(scene),pos=new THREE.Vector3(city.spawn.x,0,city.spawn.z),keys=new Set();
let yaw=0,pitch=0,vy=0,onGround=true,locked=false;
addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('click',()=>renderer.domElement.requestPointerLock());
document.addEventListener('pointerlockchange',()=>locked=!!document.pointerLockElement);
addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0022,-1.45,1.45);});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let prev=performance.now(),frames=0,elapsed=0,fps=0;
renderer.setAnimationLoop(now=>{const dt=Math.min((now-prev)/1000,.04);prev=now;
 const f=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),r=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),len=Math.hypot(f,r)||1,speed=(keys.has('ShiftLeft')?12:7)*dt/len;
 const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*speed,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*speed;
 if(!city.colide(pos.x+dx,pos.z))pos.x+=dx;if(!city.colide(pos.x,pos.z+dz))pos.z+=dz;
 if(onGround&&keys.has('Space')){vy=8.5;onGround=false;}vy-=22*dt;pos.y+=vy*dt;if(pos.y<=0){pos.y=0;vy=0;onGround=true;}
 camera.position.set(pos.x,pos.y+1.7,pos.z);camera.rotation.set(pitch,yaw,0);frames++;elapsed+=dt;if(elapsed>=.5){fps=Math.round(frames/elapsed);frames=0;elapsed=0;}
 hud.textContent=`CITYORG · CIDADE LOW-POLY · ${fps} FPS\nMuros perimetrais · 300 × 300 m · colisão ativa\nWASD mover · Shift correr · Espaço pular · clique capturar mouse`;
 renderer.render(scene,camera);
});
