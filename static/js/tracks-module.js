import * as THREE from './three.module.js';
import { OrbitControls } from './OrbitControls.js';


console.log("tracks-module.js loaded, THREE =", typeof THREE);

// ----- Synthetic path data (fake robot track) -----
const poses = [];
for (let i = 0; i < 300; i++) {
  const t = i * 100; // ms
  poses.push({
	t_ms: t,
	x: 0.02 * i,
	y: 0.5 * Math.sin(i * 0.1),
	z: 1.0 + 0.4 * Math.cos(i * 0.07)
  });
}

// HTML elements
const canvas  = document.getElementById("trackCanvas");
const slider  = document.getElementById("timeSlider");
const playBtn = document.getElementById("playPause");

slider.max = poses.length - 1;

let idx     = 0;
let playing = false;

// ----- THREE.js setup -----
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);

const camera = new THREE.PerspectiveCamera(
  60,
  canvas.clientWidth / canvas.clientHeight,
  0.01,
  100
);
camera.position.set(3, 2, 4);
camera.lookAt(0, 1, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

// Orbit controls: user can rotate/zoom
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(1.5, 1.5, 1.0);

// Light
const light = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(light);

// Axes helper
const axes = new THREE.AxesHelper(1.5);
scene.add(axes);

// Pool volume box
const poolWidth  = 4;
const poolLength = 6;
const poolDepth  = 3;

const poolGeom = new THREE.BoxGeometry(poolLength, poolDepth, poolWidth);
const poolWire = new THREE.WireframeGeometry(poolGeom);
const poolLine = new THREE.LineSegments(
  poolWire,
  new THREE.LineBasicMaterial({ color: 0x444c66 })
);
poolLine.position.set(poolLength / 2, poolDepth / 2, poolWidth / 2);
scene.add(poolLine);

// Path line
const pathPoints = poses.map(p => new THREE.Vector3(p.x, p.z, p.y));
const pathGeom   = new THREE.BufferGeometry().setFromPoints(pathPoints);
const pathLine   = new THREE.Line(
  pathGeom,
  new THREE.LineBasicMaterial({ color: 0x00bcd4 })
);
scene.add(pathLine);

// Marker
const markerGeom = new THREE.SphereGeometry(0.08, 16, 16);
const markerMat  = new THREE.MeshBasicMaterial({ color: 0xffd54f });
const marker     = new THREE.Mesh(markerGeom, markerMat);
scene.add(marker);

function updateMarker(i) {
  const p = poses[i];
  marker.position.set(p.x, p.z, p.y);
}

// ----- UI wiring -----
playBtn.addEventListener("click", () => {
  playing = !playing;
  playBtn.textContent = playing ? "Pause" : "Play";
});

slider.addEventListener("input", e => {
  idx = parseInt(e.target.value, 10);
  updateMarker(idx);
});

// Resize handler
function onResize() {
  const width  = canvas.clientWidth;
  const height = canvas.clientHeight || 400;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener("resize", onResize);

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  if (playing) {
	idx = (idx + 1) % poses.length;
	slider.value = idx;
	updateMarker(idx);
  }

  controls.update();
  renderer.render(scene, camera);
}

// Initialize
updateMarker(0);
onResize();
animate();
