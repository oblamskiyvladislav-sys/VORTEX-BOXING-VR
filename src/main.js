
import * as THREE from 'three';
import {
  HandLandmarker,
  FilesetResolver
} from '@mediapipe/tasks-vision';
import './style.css';
alert("VORTEX BOXING VR: JavaScript працює!");
// ==========================================
// VORTEX BOXING VR - MAIN ENGINE
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080a12);
scene.fog = new THREE.FogExp2(0x080a12, 0.018);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setScissorTest(true);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.body.appendChild(renderer.domElement);

// ==========================================
// MATERIALS
// ==========================================

const material = (color, roughness = 0.6, metalness = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });

const black = material(0x10131c);
const red = material(0xe51c3e, 0.3, 0.2);
const blue = material(0x126bff, 0.3, 0.2);
const white = material(0xe9edf5, 0.4);
const skin = material(0xb97855);
const darkSkin = material(0x75432f);
const gold = material(0xd4a84e, 0.25, 0.7);

// ==========================================
// LIGHTING
// ==========================================

scene.add(
  new THREE.HemisphereLight(0xa9c8ff, 0x17101b, 1.6)
);

scene.add(
  new THREE.AmbientLight(0xffffff, 0.35)
);

const mainLight = new THREE.DirectionalLight(0xffffff, 3.5);
mainLight.position.set(-3, 10, 5);
mainLight.castShadow = true;
mainLight.shadow.mapSize.set(1024, 1024);
scene.add(mainLight);

function addSpotlight(color, x, y, z) {
  const light = new THREE.SpotLight(
    color, 100, 22, Math.PI / 5, 0.45, 1.5
  );

  light.position.set(x, y, z);
  light.target.position.set(0, 0, -3);

  scene.add(light, light.target);
}

addSpotlight(0xffffff, -5, 9, -2);
addSpotlight(0xffffff, 5, 9, -2);
addSpotlight(0xff1744, -7, 6, -7);
addSpotlight(0x176bff, 7, 6, -7);

// ==========================================
// ARENA
// ==========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 70),
  material(0x080b13, 0.9)
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.22;
ground.receiveShadow = true;
scene.add(ground);

const backWall = new THREE.Mesh(
  new THREE.BoxGeometry(28, 11, 0.5),
  black
);

backWall.position.set(0, 5, -12);
scene.add(backWall);

// ==========================================
// BOXING RING
// ==========================================

const platform = new THREE.Mesh(
  new THREE.BoxGeometry(8, 0.45, 8),
  black
);

platform.position.set(0, 0, -3);
platform.castShadow = true;
platform.receiveShadow = true;
scene.add(platform);

const ringFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(7.8, 7.8),
  material(0x253e60, 0.8)
);

ringFloor.rotation.x = -Math.PI / 2;
ringFloor.position.set(0, 0.24, -3);
scene.add(ringFloor);

// Ring logo

const logoCanvas = document.createElement('canvas');
logoCanvas.width = 512;
logoCanvas.height = 256;

const ctx = logoCanvas.getContext('2d');

ctx.fillStyle = '#253e60';
ctx.fillRect(0, 0, 512, 256);

ctx.textAlign = 'center';
ctx.fillStyle = '#e51c3e';
ctx.font = 'bold 78px Arial';
ctx.fillText('VORTEX', 256, 120);

ctx.fillStyle = '#ffffff';
ctx.font = 'bold 30px Arial';
ctx.fillText('BOXING CHAMPIONSHIP', 256, 175);

const logo = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 1.3),
  new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(logoCanvas)
  })
);

logo.rotation.x = -Math.PI / 2;
logo.position.set(0, 0.247, -3);
scene.add(logo);

// ==========================================
// RING ROPES
// ==========================================

function createRope(a, b, mat) {
  const direction = new THREE.Vector3().subVectors(b, a);

  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.045, 0.045, direction.length(), 16
    ),
    mat
  );

  mesh.position.copy(a).add(b).multiplyScalar(0.5);

  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize()
  );

  mesh.castShadow = true;
  scene.add(mesh);
}

for (const y of [0.9, 1.35, 1.8]) {
  const r = 3.6;

  createRope(
    new THREE.Vector3(-r, y, 1),
    new THREE.Vector3(r, y, 1),
    red
  );

  createRope(
    new THREE.Vector3(-r, y, -7),
    new THREE.Vector3(r, y, -7),
    blue
  );

  createRope(
    new THREE.Vector3(-r, y, -7),
    new THREE.Vector3(-r, y, 1),
    white
  );

  createRope(
    new THREE.Vector3(r, y, -7),
    new THREE.Vector3(r, y, 1),
    white
  );
}

for (const x of [-3.6, 3.6]) {
  for (const z of [-7, 1]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 2.2, 24),
      red
    );

    post.position.set(x, 1.1, z);
    post.castShadow = true;
    scene.add(post);
  }
}

// ==========================================
// STADIUM CROWD
// ==========================================

const crowdColors = [
  0xeeeeee,
  0xd62839,
  0x176bff,
  0xf1b84b,
  0x35a879,
  0x777b91
];

const crowdGeometry = new THREE.SphereGeometry(0.11, 7, 6);

for (let row = 0; row < 5; row++) {
  const z = -9 - row * 0.75;
  const y = 1.2 + row * 0.55;

  const seats = new THREE.Mesh(
    new THREE.BoxGeometry(23, 0.3, 0.65),
    material(0x20283b)
  );

  seats.position.set(0, y - 0.2, z);
  scene.add(seats);

  for (let i = 0; i < 42; i++) {
    const person = new THREE.Mesh(
      crowdGeometry,
      material(crowdColors[(i + row * 3) % crowdColors.length])
    );

    person.position.set(-10.5 + i * 0.51, y, z);
    person.scale.y = 1.5;
    scene.add(person);
  }
}

// ==========================================
// OPPONENT
// ==========================================

const opponent = new THREE.Group();
opponent.position.set(0, 0.25, -4.9);
scene.add(opponent);

function createPart(parent, geometry, mat, x, y, z) {
  const mesh = new THREE.Mesh(geometry, mat);

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  parent.add(mesh);
  return mesh;
}

const torso = createPart(
  opponent,
  new THREE.CapsuleGeometry(0.42, 0.85, 8, 16),
  skin,
  0, 1.55, 0
);

torso.scale.set(1.1, 1, 0.8);

createPart(
  opponent,
  new THREE.CylinderGeometry(0.13, 0.17, 0.3, 16),
  skin,
  0, 2.25, 0
);

const head = createPart(
  opponent,
  new THREE.SphereGeometry(0.29, 32, 24),
  skin,
  0, 2.65, 0
);

head.scale.set(0.9, 1.15, 0.9);

createPart(
  opponent,
  new THREE.SphereGeometry(
    0.29, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2
  ),
  black,
  0, 2.77, 0
);

createPart(
  opponent,
  new THREE.BoxGeometry(0.9, 0.52, 0.48),
  blue,
  0, 0.94, 0
);

for (const side of [-1, 1]) {
  const leg = createPart(
    opponent,
    new THREE.CapsuleGeometry(0.14, 0.62, 6, 12),
    darkSkin,
    side * 0.23, 0.43, 0
  );

  leg.rotation.z = side * 0.08;
}

const opponentArms = [];

for (const side of [-1, 1]) {
  const arm = createPart(
    opponent,
    new THREE.CapsuleGeometry(0.14, 0.62, 6, 12),
    skin,
    side * 0.48, 1.75, 0
  );

  arm.rotation.z = side * -0.45;
  opponentArms.push(arm);

  createPart(
    opponent,
    new THREE.SphereGeometry(0.2, 24, 20),
    red,
    side * 0.66, 1.45, 0.2
  );
}

// ==========================================
// PLAYER GLOVES
// ==========================================

function createGlove(color) {
  const group = new THREE.Group();
  const gloveMaterial = material(color, 0.25, 0.15);

  const fist = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 32, 24),
    gloveMaterial
  );

  fist.scale.set(1.05, 1.12, 1.3);
  fist.castShadow = true;
  group.add(fist);

  const cuff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.16, 0.27, 24),
    white
  );

  cuff.position.z = 0.2;
  group.add(cuff);

  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.012, 8, 24),
    gold
  );

  seam.rotation.x = Math.PI / 2;
  seam.position.z = 0.3;
  group.add(seam);

  return group;
}

// ==========================================
// VR CAMERAS
// ==========================================

const cameraRig = new THREE.Group();
cameraRig.position.set(0, 1.65, 5);
scene.add(cameraRig);

const cameraLeft = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
const cameraRight = new THREE.PerspectiveCamera(75, 1, 0.1, 100);

cameraLeft.position.set(-0.032, 0, 0);
cameraRight.position.set(0.032, 0, 0);

cameraRig.add(cameraLeft, cameraRight);

function addPlayerGloves(camera) {
  const left = createGlove(0xe51c3e);
  const right = createGlove(0x176bff);

  left.position.set(-0.37, -0.34, -0.85);
  right.position.set(0.37, -0.34, -0.85);

  camera.add(left, right);

  return { left, right };
}

const glovesLeft = addPlayerGloves(cameraLeft);
const glovesRight = addPlayerGloves(cameraRight);

// ==========================================
// HEAD TRACKING
// ==========================================

let headTrackingEnabled = false;

const sensorEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const sensorQuaternion = new THREE.Quaternion();
const correctionQuaternion = new THREE.Quaternion();
const screenQuaternion = new THREE.Quaternion();

const axisX = new THREE.Vector3(1, 0, 0);
const axisZ = new THREE.Vector3(0, 0, 1);

function handleDeviceOrientation(event) {
  if (
    event.alpha === null ||
    event.beta === null ||
    event.gamma === null
  ) return;

  sensorEuler.set(
    THREE.MathUtils.degToRad(event.beta),
    THREE.MathUtils.degToRad(event.alpha),
    -THREE.MathUtils.degToRad(event.gamma),
    'YXZ'
  );

  sensorQuaternion.setFromEuler(sensorEuler);

  correctionQuaternion.setFromAxisAngle(axisX, -Math.PI / 2);
  sensorQuaternion.multiply(correctionQuaternion);

  const screenAngle = THREE.MathUtils.degToRad(
    window.screen.orientation?.angle ??
    window.orientation ??
    0
  );

  screenQuaternion.setFromAxisAngle(axisZ, -screenAngle);
  sensorQuaternion.multiply(screenQuaternion);

  cameraRig.quaternion.copy(sensorQuaternion);
  headTrackingEnabled = true;
}

async function startHeadTracking() {
  try {
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      const permission =
        await DeviceOrientationEvent.requestPermission();

      if (permission !== 'granted') {
        throw new Error('Дозвіл на гіроскоп не надано');
      }
    }

    window.addEventListener(
      'deviceorientation',
      handleDeviceOrientation
    );

    document.getElementById('startVR').textContent =
      'HEAD TRACKING УВІМКНЕНО';

  } catch (error) {
    console.error(error);
    document.getElementById('startVR').textContent =
      'ПОМИЛКА ГІРОСКОПА';
  }
}

// ==========================================
// MEDIAPIPE HAND TRACKING
// ==========================================

let handLandmarker = null;
let handCameraStream = null;
let handTrackingActive = false;
let lastVideoTime = -1;
let handBusy = false;

const handPanel = document.createElement('div');

handPanel.id = 'handPanel';

handPanel.innerHTML = `
  <div id="handStatus">HAND TRACKING: OFF</div>
  <video id="handVideo" autoplay playsinline muted></video>
  <canvas id="handCanvas"></canvas>
  <div id="handCount">Руки: 0</div>
`;

document.body.appendChild(handPanel);

const handVideo = document.getElementById('handVideo');
const handCanvas = document.getElementById('handCanvas');
const handCtx = handCanvas.getContext('2d');

const handStatus = document.getElementById('handStatus');
const handCount = document.getElementById('handCount');

const handButton = document.createElement('button');

handButton.id = 'startHands';
handButton.textContent = 'УВІМКНУТИ ВІДСТЕЖЕННЯ РУК';

document.body.appendChild(handButton);

const visionURL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';

const modelURL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

async function initializeHandTracking() {
  handStatus.textContent = 'ЗАВАНТАЖЕННЯ AI...';

  const vision = await FilesetResolver.forVisionTasks(visionURL);

  try {
    handLandmarker = await HandLandmarker.createFromOptions(
      vision,
      {
        baseOptions: {
          modelAssetPath: modelURL,
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5
      }
    );
  } catch (gpuError) {
    console.warn('GPU unavailable, switching to CPU:', gpuError);

    handLandmarker = await HandLandmarker.createFromOptions(
      vision,
      {
        baseOptions: {
          modelAssetPath: modelURL,
          delegate: 'CPU'
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5
      }
    );
  }
}

async function startHandCamera() {
  try {
    handButton.disabled = true;
    handButton.textContent = 'ЗАПУСК КАМЕРИ...';

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Камера потребує HTTPS-з’єднання');
    }

    await initializeHandTracking();

    handCameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 }
      }
    });

    handVideo.srcObject = handCameraStream;
    await handVideo.play();

    handCanvas.width = handVideo.videoWidth;
    handCanvas.height = handVideo.videoHeight;

    handTrackingActive = true;

    handStatus.textContent = 'КАМЕРА ПРАЦЮЄ';
    handButton.textContent = 'ВІДСТЕЖЕННЯ УВІМКНЕНО';

    detectHands();

  } catch (error) {
    console.error('Hand tracking error:', error);

    handStatus.textContent = 'ПОМИЛКА: ' + error.message;
    handButton.textContent = 'СПРОБУВАТИ ЩЕ';
    handButton.disabled = false;
  }
}

const handConnections = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],
  [0,17]
];

function drawHands(result) {
  const width = handCanvas.width;
  const height = handCanvas.height;

  handCtx.clearRect(0, 0, width, height);

  const hands = result.landmarks || [];

  handCount.textContent = 'Руки: ' + hands.length;

  if (hands.length === 0) {
    handStatus.textContent = 'ШУКАЮ РУКИ...';
    return;
  }

  handStatus.textContent = 'РУКИ ВИЯВЛЕНО: ' + hands.length;

  for (const landmarks of hands) {
    handCtx.strokeStyle = '#00ff88';
    handCtx.lineWidth = 4;

    for (const [a, b] of handConnections) {
      const p1 = landmarks[a];
      const p2 = landmarks[b];

      handCtx.beginPath();
      handCtx.moveTo(p1.x * width, p1.y * height);
      handCtx.lineTo(p2.x * width, p2.y * height);
      handCtx.stroke();
    }

    for (const point of landmarks) {
      handCtx.beginPath();

      handCtx.arc(
        point.x * width,
        point.y * height,
        5,
        0,
        Math.PI * 2
      );

      handCtx.fillStyle = '#ff1744';
      handCtx.fill();
    }
  }
}

function detectHands() {
  if (!handTrackingActive || !handLandmarker) return;

  if (
    !handBusy &&
    handVideo.readyState >= 2 &&
    handVideo.currentTime !== lastVideoTime
  ) {
    handBusy = true;
    lastVideoTime = handVideo.currentTime;

    try {
      const result = handLandmarker.detectForVideo(
        handVideo,
        performance.now()
      );

      drawHands(result);
    } catch (error) {
      console.error('Detection error:', error);
    } finally {
      handBusy = false;
    }
  }

  requestAnimationFrame(detectHands);
}

handButton.addEventListener('click', startHandCamera);

// ==========================================
// UI
// ==========================================

const vrButton = document.createElement('button');

vrButton.id = 'startVR';
vrButton.textContent = 'УВІМКНУТИ VR';

document.body.appendChild(vrButton);

vrButton.addEventListener('click', startHeadTracking);

// ==========================================
// ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  opponent.position.y = 0.25 + Math.sin(time * 2) * 0.025;
  torso.scale.y = 1 + Math.sin(time * 2) * 0.012;

  opponentArms.forEach((arm, index) => {
    arm.rotation.x = Math.sin(time * 2 + index) * 0.05;
  });

  const width = window.innerWidth;
  const height = window.innerHeight;
  const half = Math.floor(width / 2);

  cameraLeft.aspect = half / height;
  cameraRight.aspect = (width - half) / height;

  cameraLeft.updateProjectionMatrix();
  cameraRight.updateProjectionMatrix();

  renderer.setSize(width, height, false);

  renderer.setViewport(0, 0, half, height);
  renderer.setScissor(0, 0, half, height);
  renderer.render(scene, cameraLeft);

  renderer.setViewport(half, 0, width - half, height);
  renderer.setScissor(half, 0, width - half, height);
  renderer.render(scene, cameraRight);
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();

console.log('VORTEX BOXING VR ENGINE LOADED');
