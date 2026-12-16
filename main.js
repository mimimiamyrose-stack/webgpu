import * as THREE from 'three';
import { Car } from './car.js';

const hud = document.querySelector('#hud');
const message = document.querySelector('#message');

function fatal(error) {
  console.error(error);
  hud.textContent = `WEBGPU NÃO INICIALIZOU\n${error?.stack || error}`;
  hud.style.background = 'rgba(145, 20, 25, .94)';
  throw error;
}

// Este projeto exige WebGPU: não aceita fallback silencioso para WebGL2.
if (!('gpu' in navigator) || !navigator.gpu) {
  fatal(new Error('Este navegador/Electron não expõe navigator.gpu. Abra por HTTPS ou localhost e use uma versão compatível com WebGPU.'));
}

const adapter = await navigator.gpu.requestAdapter();
if (!adapter) {
  fatal(new Error('O navegador não encontrou um adaptador WebGPU. Verifique GPU, driver e aceleração de hardware.'));
}

const renderer = new THREE.WebGPURenderer({
  antialias: true,
  forceWebGL: false
});

try {
  await renderer.init();
} catch (error) {
  fatal(new Error(`Falha durante renderer.init(): ${error?.message || error}`));
}

// Verifica o backend quando a versão do Three.js expõe a identificação.
const backendFlag = renderer.backend?.isWebGPUBackend;
const backendClass = renderer.backend?.constructor?.name || 'Backend desconhecido';
if (backendFlag === false || /WebGL/i.test(backendClass)) {
  fatal(new Error(`O Three.js selecionou ${backendClass}, não WebGPU. Este projeto está configurado para exigir WebGPU.`));
}
const backendName = backendFlag === true || /WebGPU/i.test(backendClass)
  ? 'WebGPU confirmado'
  : `WebGPU adapter detectado; backend: ${backendClass}`;

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9edf2);
scene.fog = new THREE.Fog(0xe9edf2, 65, 150);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 250);
camera.position.set(0, 5, 12);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(100, 20, 0xb7c0ca, 0xdce1e7);
grid.position.y = 0.012;
scene.add(grid);

const boundaryPoints = [
  new THREE.Vector3(-50, 0.025, -50), new THREE.Vector3(50, 0.025, -50),
  new THREE.Vector3(50, 0.025, 50), new THREE.Vector3(-50, 0.025, 50)
];
scene.add(new THREE.LineLoop(
  new THREE.BufferGeometry().setFromPoints(boundaryPoints),
  new THREE.LineBasicMaterial({ color: 0x8c98a5 })
));

scene.add(new THREE.HemisphereLight(0xffffff, 0x9da8b4, 1.8));
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(-25, 45, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, {
  left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 110
});
scene.add(sun);

const player = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.38, 1.05, 5, 10),
  new THREE.MeshStandardMaterial({ color: 0x2869d8, roughness: 0.68 })
);
player.castShadow = true;
player.position.set(-5, 0.92, -8);
scene.add(player);

const car = new Car(scene);
const keys = new Set();
const pressed = new Set();
let driving = false;
let firstPerson = false;
let yaw = 0.45;
let pitch = 0.24;
let mouseX = 0;
let mouseY = 0;

addEventListener('keydown', (event) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  if (!event.repeat) pressed.add(event.code);
  keys.add(event.code);
});
addEventListener('keyup', (event) => keys.delete(event.code));
addEventListener('blur', () => { keys.clear(); pressed.clear(); });

renderer.domElement.addEventListener('click', () => {
  if (document.pointerLockElement !== renderer.domElement) renderer.domElement.requestPointerLock?.();
});
addEventListener('mousemove', (event) => {
  if (document.pointerLockElement === renderer.domElement && !driving) {
    mouseX += event.movementX;
    mouseY += event.movementY;
  }
});

const clampWorld = (v) => THREE.MathUtils.clamp(v, -48, 48);
const clock = new THREE.Clock();
const target = new THREE.Vector3();
const offset = new THREE.Vector3();

function enterOrExitCar() {
  if (!driving) {
    if (player.position.distanceTo(car.position) < 4.2) {
      driving = true;
      player.visible = false;
      message.textContent = 'No veículo: W acelerar · S frear/ré · A/D virar · Espaço freio de mão · V câmera · F sair';
    } else {
      message.textContent = 'Chegue a menos de 4 metros do carro para entrar (F).';
    }
  } else {
    driving = false;
    firstPerson = false;
    player.position.copy(car.position).add(car.right.clone().multiplyScalar(2.4));
    player.position.y = 0.92;
    player.visible = true;
    yaw = car.heading + Math.PI;
    message.textContent = 'WASD mover · Espaço pular · F entrar no carro · Clique para capturar o mouse';
  }
}

function updatePlayer(dt) {
  let forward = 0;
  let side = 0;
  if (keys.has('KeyW')) forward += 1;
  if (keys.has('KeyS')) forward -= 1;
  if (keys.has('KeyD')) side += 1;
  if (keys.has('KeyA')) side -= 1;

  const speed = keys.has('ShiftLeft') ? 8.2 : 5.1;
  const direction = new THREE.Vector3(
    Math.sin(yaw) * forward + Math.cos(yaw) * side,
    0,
    Math.cos(yaw) * forward - Math.sin(yaw) * side
  );
  if (direction.lengthSq() > 0) {
    direction.normalize();
    player.position.x = clampWorld(player.position.x + direction.x * speed * dt);
    player.position.z = clampWorld(player.position.z + direction.z * speed * dt);
    player.rotation.y = Math.atan2(direction.x, direction.z);
  }

  player.userData.verticalVelocity ??= 0;
  player.userData.grounded ??= true;
  if (pressed.has('Space') && player.userData.grounded) {
    player.userData.verticalVelocity = 7.2;
    player.userData.grounded = false;
  }
  player.userData.verticalVelocity -= 20 * dt;
  player.position.y += player.userData.verticalVelocity * dt;
  if (player.position.y <= 0.92) {
    player.position.y = 0.92;
    player.userData.verticalVelocity = 0;
    player.userData.grounded = true;
  }
}

function updateCamera(dt) {
  if (!driving) {
    yaw -= mouseX * 0.0024;
    pitch = THREE.MathUtils.clamp(pitch + mouseY * 0.0024, -0.1, 1.05);
    mouseX = mouseY = 0;
    target.set(player.position.x, player.position.y + 0.35, player.position.z);
    offset.set(
      Math.sin(yaw) * Math.cos(pitch) * 6.5,
      Math.sin(pitch) * 6.5 + 1.1,
      Math.cos(yaw) * Math.cos(pitch) * 6.5
    );
    camera.position.lerp(target.clone().add(offset), Math.min(1, 9 * dt));
    camera.lookAt(target);
  } else if (firstPerson) {
    const eye = car.position.clone().add(new THREE.Vector3(0, 1.28, 0));
    eye.add(car.forward.clone().multiplyScalar(0.55));
    camera.position.copy(eye);
    camera.lookAt(eye.clone().add(car.forward));
  } else {
    target.set(car.position.x, 1.0, car.position.z);
    offset.set(-Math.sin(car.heading) * 8, 3.5, -Math.cos(car.heading) * 8);
    camera.position.lerp(target.clone().add(offset), Math.min(1, 5 * dt));
    camera.lookAt(target);
  }
}

function animate() {
  const dt = Math.min(clock.getDelta(), 0.04);

  if (pressed.has('KeyF')) enterOrExitCar();
  if (driving && pressed.has('KeyV')) firstPerson = !firstPerson;

  if (!driving) updatePlayer(dt);
  car.update(dt, keys, driving);
  updateCamera(dt);

  const speed = Math.abs(car.forwardSpeed * 3.6).toFixed(0);
  hud.textContent =
    `MEGASTRUCTURE — BASE WEBGPU\nMotor: ${backendName}\nÁrea: 100 × 100 metros\n` +
    (driving
      ? `Modo: dirigindo\nVelocidade: ${speed} km/h\nW/S acelerar/frear · A/D direção\nEspaço freio de mão · V câmera · F sair`
      : 'Modo: a pé\nWASD mover · Espaço pular\nShift correr · F entrar no carro');
  pressed.clear();
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
