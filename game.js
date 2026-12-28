import * as THREE from "three";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js";

const AUDIO_BASE = "https://p.hrmnx.site/assets/audio/";

const passages = {
  en: [
    "Humanity perceives the world through an incomplete spectrum.",
    "What people call reality is only one interpretation of existence.",
    "Light contains frequencies that cannot ordinarily be perceived.",
    "Seven frequencies (or an unknown quantity designated X) are believed to be necessary to reach the Illuminated Plane.",
    "Each frequency represents a different aspect of perception, existence or consciousness.",
    "When the frequencies are brought together, the Refraction can occur."
  ],
  ko: [
    "인류는 불완전한 스펙트럼을 통해 세상을 인식한다.",
    "사람들이 현실이라 부르는 것은 존재에 대한 하나의 해석일 뿐이다.",
    "빛에는 일반적으로 인식할 수 없는 주파수들이 존재한다.",
    "일곱 개의 주파수(또는 X로 표기되는 미지의 수량)가 일루미네이티드 플레인에 도달하는 데 필요하다고 여겨진다.",
    "각 주파수는 지각, 존재 또는 의식의 서로 다른 측면을 나타낸다.",
    "주파수들이 하나로 모이면, 리프랙션이 일어날 수 있다."
  ]
};

const languageScreen = document.querySelector("#language-screen");
const introScreen = document.querySelector("#intro-screen");
const titleScreen = document.querySelector("#title-screen");
const gameLogo = document.querySelector("#game-logo");
const newGameButton = document.querySelector("#new-game-button");
const continueButton = document.querySelector("#continue-button");
const settingsButton = document.querySelector("#settings-button");
const settingsPanel = document.querySelector("#settings-panel");
const settingsClose = document.querySelector("#settings-close");
const musicVolume = document.querySelector("#music-volume");
const titleMenu = document.querySelector("#title-menu");
const newGamePanel = document.querySelector("#new-game-panel");
const returnMenuButton = document.querySelector("#return-menu-button");
const newGameMessage = document.querySelector("#new-game-message");
const passageNode = document.querySelector("#passage");
const nextButton = document.querySelector("#next-button");

let language = "en";
let passageIndex = 0;
let typingTimer = 0;
let clickSound = null;
let currentVoice = null;
let music = null;
let rayeTheme = null;
let started = false;
let titleTransitionStarted = false;
let titleTransitionAt = 0;
const prismColours = [0xff3434, 0xffd12e, 0x54e879, 0x438cff, 0xa66aff];
const prismColourHex = ["#ff3434", "#ffd12e", "#54e879", "#438cff", "#a66aff"];

function stopVoice() {
  if (!currentVoice) return;
  currentVoice.pause();
  currentVoice.currentTime = 0;
  currentVoice = null;
}

function playVoice(index) {
  stopVoice();
  const number = String(index + 1).padStart(2, "0");
  currentVoice = new Audio(`${AUDIO_BASE}voice-${language}-${number}.mp3`);
  currentVoice.preload = "auto";
  currentVoice.play().catch(error => {
    console.warn("PYRE narration could not play:", error);
  });
}

function playClick() {
  if (!clickSound) return;
  const click = clickSound.cloneNode();
  click.volume = 0.55;
  click.play().catch(() => {});
}

function typePassage() {
  window.clearTimeout(typingTimer);
  const text = passages[language][passageIndex];
  passageNode.textContent = "";
  passageNode.lang = language;
  nextButton.disabled = true;
  nextButton.hidden = false;
  nextButton.textContent = passageIndex === passages[language].length - 1
    ? (language === "ko" ? "완료" : "FINISH")
    : (language === "ko" ? "다음" : "NEXT");

  let position = 0;
  const delay = language === "ko" ? 58 : 42;
  playVoice(passageIndex);

  function tick() {
    if (position >= text.length) {
      nextButton.disabled = false;
      return;
    }
    const character = text[position++];
    passageNode.textContent += character;
    if (!/\\s/.test(character)) playClick();
    typingTimer = window.setTimeout(tick, delay);
  }
  tick();
}

function beginIntro(selectedLanguage) {
  if (started) return;
  started = true;
  language = selectedLanguage;
  document.documentElement.lang = language;
  document.body.lang = language;
  languageScreen.hidden = true;
  introScreen.hidden = false;

  music = new Audio(`${AUDIO_BASE}background-music.mp3`);
  music.loop = true;
  music.volume = 0.9;
  music.preload = "auto";
  music.play().catch(error => {
    console.warn("PYRE background music could not play:", error);
  });

  clickSound = new Audio(`${AUDIO_BASE}typewriter-click.mp3`);
  clickSound.preload = "auto";
  passageIndex = 0;
  typePassage();
}

document.querySelectorAll("[data-language]").forEach(button => {
  button.addEventListener("click", () => beginIntro(button.dataset.language));
});

nextButton.addEventListener("click", () => {
  if (nextButton.disabled) return;
  window.clearTimeout(typingTimer);
  stopVoice();

  if (passageIndex < passages[language].length - 1) {
    passageIndex += 1;
    typePassage();
    return;
  }

  finishIntro();
});

function finishIntro() {
  if (titleTransitionStarted) return;
  titleTransitionStarted = true;
  stopVoice();
  window.clearTimeout(typingTimer);
  nextButton.disabled = true;

  // Fade only the outgoing PYRE track. The incoming RAYE theme starts at
  // full volume, without a fade-in. Add the file at this repository path.
  rayeTheme = new Audio("./assets/audio/raye-theme.mp3");
  rayeTheme.loop = true;
  rayeTheme.volume = 1;
  rayeTheme.preload = "auto";
  rayeTheme.play().catch(error => {
    console.warn("RAYE theme could not play. Expected ./assets/audio/raye-theme.mp3:", error);
  });

  if (music) {
    const outgoing = music;
    const initialVolume = outgoing.volume;
    const fadeStarted = performance.now();
    const fadeDuration = 1900;
    const fade = () => {
      const progress = Math.min(1, (performance.now() - fadeStarted) / fadeDuration);
      outgoing.volume = initialVolume * (1 - progress);
      if (progress < 1) {
        window.setTimeout(fade, 35);
      } else {
        outgoing.pause();
        outgoing.currentTime = 0;
      }
    };
    fade();
  }

  introScreen.classList.add("leaving");
  titleScreen.hidden = false;
  window.requestAnimationFrame(() => titleScreen.classList.add("visible"));
  titleTransitionAt = clock.getElapsedTime();
  titleTransitionStarted = true;
  window.setTimeout(() => {
    introScreen.hidden = true;
    document.querySelector("#game-shell").classList.add("title-active");
  }, 1100);
}

newGameButton.addEventListener("click", () => {
  titleMenu.hidden = true;
  settingsPanel.hidden = true;
  newGamePanel.hidden = false;
  newGameMessage.textContent = language === "ko"
    ? "첫 번째 이야기가 곧 시작됩니다."
    : "The first chapter is being prepared.";
});

continueButton.addEventListener("click", () => {
  // Continue remains unavailable until a save system has been added.
});

settingsButton.addEventListener("click", () => {
  titleMenu.hidden = true;
  settingsPanel.hidden = false;
});

settingsClose.addEventListener("click", () => {
  settingsPanel.hidden = true;
  titleMenu.hidden = false;
});

musicVolume.addEventListener("input", () => {
  const volume = Number(musicVolume.value) / 100;
  if (rayeTheme) rayeTheme.volume = volume;
});

returnMenuButton.addEventListener("click", () => {
  newGamePanel.hidden = true;
  titleMenu.hidden = false;
});

window.addEventListener("pagehide", () => {
  window.clearTimeout(typingTimer);
  stopVoice();
  if (music) {
    music.pause();
    music.currentTime = 0;
  }
});

// Black stage with one stationary glass prism. No characters, chapel, floor,
// particles or extra scenery: the prism is the sole 3D object in the scene.
const canvas = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = null;

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
camera.position.set(0.15, 0.22, 7.4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
pmrem.dispose();


// Full-frame spectral flare field. The moving radial streaks sit behind the
// title and prism, so their light appears to pass through the glass.
const flareUniforms = {
  uTime: { value: 0 },
  uTint: { value: new THREE.Color(0xff3434) },
  uAspect: { value: 1 },
  uPulse: { value: 0 }
};
const flareMaterial = new THREE.ShaderMaterial({
  uniforms: flareUniforms,
  transparent: true,
  depthWrite: false,
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    uniform float uAspect;
    uniform vec3 uTint;
    void main() {
      vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
      float a = atan(p.y, p.x);
      float r = length(p);
      float sweep = uTime * 0.12;
      float rays = pow(max(0.0, sin(a * 17.0 + sin(a * 4.0 + sweep) * 1.4 + sweep)), 22.0);
      float fineRays = pow(max(0.0, sin(a * 39.0 - sweep * 1.7)), 34.0);
      float core = exp(-r * 5.2);
      float haze = exp(-abs(p.y - sin(p.x * 2.2 + sweep) * 0.07) * 18.0) * exp(-abs(p.x) * 1.2);
      float movingGlint = exp(-length(p - vec2(sin(sweep) * 0.28, cos(sweep * 0.8) * 0.18)) * 18.0);
      float intensity = (rays * 0.68 + fineRays * 0.24 + core * 0.42 + haze * 0.38 + movingGlint * 0.85) * uPulse;
      vec3 spectral = mix(uTint, vec3(0.68, 0.82, 1.0), 0.42 + 0.28 * sin(a * 3.0 + sweep));
      vec3 colour = spectral * intensity;
      gl_FragColor = vec4(colour, clamp(intensity * 1.45, 0.0, 0.82));
    }
  `
});
const flareField = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), flareMaterial);
flareField.position.set(0, 0, -3.2);
scene.add(flareField);

// The title is a real scene texture, not DOM text. This lets the glass prism
// refract, duplicate and internally reflect the lettering.
const titleCanvas = document.createElement("canvas");
titleCanvas.width = 1800;
titleCanvas.height = 520;
const titleContext = titleCanvas.getContext("2d");
const titleTexture = new THREE.CanvasTexture(titleCanvas);
titleTexture.colorSpace = THREE.SRGBColorSpace;
titleTexture.minFilter = THREE.LinearMipmapLinearFilter;
titleTexture.magFilter = THREE.LinearFilter;
const titleMaterial = new THREE.MeshBasicMaterial({
  map: titleTexture, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  opacity: 0
});
const titlePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.13), titleMaterial);
titlePlane.position.set(0, 1.02, -1.55);
scene.add(titlePlane);

// Several faint, mirrored title images sit within the glass volume. Their
// different angles create the layered mirror/reflection impression without
// changing the proportions of the main lettering.
const internalReflections = [];
const internalReflectionGroup = new THREE.Group();
[
  { x: 0.0, y: 0.02, z: 0.48, ry: Math.PI, rx: 0.08, opacity: 0.27, sx: -0.72, sy: 0.72 },
  { x: -0.08, y: 0.0, z: 0.30, ry: 0.52, rx: -0.16, opacity: 0.19, sx: 0.58, sy: 0.58 },
  { x: 0.08, y: 0.04, z: 0.12, ry: -0.62, rx: 0.19, opacity: 0.14, sx: -0.48, sy: 0.48 },
  { x: 0.0, y: -0.04, z: -0.08, ry: Math.PI + 0.34, rx: -0.1, opacity: 0.11, sx: 0.40, sy: 0.40 }
].forEach(config => {
  const material = titleMaterial.clone();
  material.opacity = 0;
  const reflected = new THREE.Mesh(titlePlane.geometry, material);
  reflected.position.set(config.x, 1.02 + config.y, config.z);
  reflected.rotation.set(config.rx, config.ry, 0);
  reflected.scale.set(config.sx, config.sy, 1);
  reflected.userData.targetOpacity = config.opacity;
  internalReflections.push(reflected);
  internalReflectionGroup.add(reflected);
});
function paintSceneTitle(colour) {
  titleContext.clearRect(0, 0, titleCanvas.width, titleCanvas.height);
  titleContext.textAlign = "center";
  titleContext.textBaseline = "middle";
  titleContext.shadowColor = colour;
  titleContext.shadowBlur = 34;
  titleContext.fillStyle = colour;
  titleContext.font = "400 270px Georgia, serif";
  titleContext.fillText("PRISM", 900, 205);
  titleContext.shadowBlur = 18;
  titleContext.font = "400 55px Georgia, serif";
  titleContext.letterSpacing = "24px";
  titleContext.fillText("THE REFRACTION", 900, 410);
  titleTexture.needsUpdate = true;
}
paintSceneTitle("#ffffff");

scene.add(new THREE.AmbientLight(0xb9c6e8, 0.28));

const keyLight = new THREE.DirectionalLight(0xf4f5ff, 2.0);
keyLight.position.set(-3.2, 5.5, 5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xb7c9ff, 1.35);
rimLight.position.set(4.5, 2.5, -4);
scene.add(rimLight);

const lowerLight = new THREE.PointLight(0x8e9dc9, 0.65, 8, 2);
lowerLight.position.set(0, -2.2, 2.8);
scene.add(lowerLight);

const prismShape = new THREE.Shape();
prismShape.moveTo(-1.28, -0.86);
prismShape.lineTo(1.28, -0.86);
prismShape.lineTo(0, 1.34);
prismShape.closePath();

const prismDepth = 1.5;
const prismGeometry = new THREE.ExtrudeGeometry(prismShape, {
  depth: prismDepth,
  bevelEnabled: true,
  bevelSegments: 5,
  steps: 1,
  bevelSize: 0.035,
  bevelThickness: 0.035,
  curveSegments: 12
});
prismGeometry.translate(0, 0, -prismDepth / 2);
prismGeometry.computeVertexNormals();

const glass = new THREE.MeshPhysicalMaterial({
  color: 0xf3f6ff,
  metalness: 0.08,
  roughness: 0.012,
  transmission: 0.88,
  thickness: 3.6,
  ior: 1.52,
  transparent: true,
  opacity: 0.99,
  clearcoat: 1,
  clearcoatRoughness: 0.004,
  iridescence: 0.9,
  iridescenceIOR: 1.34,
  iridescenceThicknessRange: [180, 720],
  specularIntensity: 1,
  specularColor: new THREE.Color(0xffffff),
  side: THREE.DoubleSide,
  attenuationColor: new THREE.Color(0xe7edff),
  attenuationDistance: 2.6,
  envMapIntensity: 3.8,
  depthWrite: false
});

const prism = new THREE.Group();
prism.add(new THREE.Mesh(prismGeometry, glass));
prism.add(internalReflectionGroup);

const edgeGeometry = new THREE.EdgesGeometry(prismGeometry, 13);
const edgeMaterial = new THREE.LineBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.94
});
prism.add(new THREE.LineSegments(edgeGeometry, edgeMaterial));
prism.position.y = -0.12;
scene.add(prism);

// Narrow spectral highlights make the polished cut-glass edges catch the
// moving key light. They stay attached to the prism as it rotates.
const spectralRim = new THREE.PointLight(0xffffff, 2.4, 6, 1.7);
spectralRim.position.set(-1.65, 1.35, 2.15);
prism.add(spectralRim);
const reflectedRim = new THREE.PointLight(0x9bbcff, 1.8, 5, 1.8);
reflectedRim.position.set(1.7, -0.75, 1.6);
prism.add(reflectedRim);

function resize() {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize, { passive: true });
resize();

const clock = new THREE.Clock();
function render() {
  const t = clock.getElapsedTime();

  // Continuous, slow prism animation: a gentle turn and subtle vertical drift.
  const titleElapsed = titleTransitionStarted ? Math.max(0, t - titleTransitionAt) : 0;
  const zoomProgress = titleTransitionStarted ? Math.min(1, titleElapsed / 2.0) : 0;
  const easedZoom = zoomProgress * zoomProgress * (3 - 2 * zoomProgress);

  prism.rotation.y = Math.sin(t * 0.22) * 0.22 + t * 0.035;
  prism.rotation.x = Math.sin(t * 0.17) * 0.045;
  const introY = -0.12 + Math.sin(t * 0.48) * 0.055;
  prism.scale.setScalar(1 - easedZoom * 0.12);
  prism.position.y = introY + easedZoom * 0.82;
  camera.position.x = 0.15 + Math.sin(t * 0.095) * 0.08;
  camera.position.y = 0.22 + Math.sin(t * 0.13) * 0.035;
  camera.lookAt(0, 0, 0);

  if (titleTransitionStarted && gameLogo) {
    const colourIndex = Math.floor((t - titleTransitionAt) / 1.05) % prismColours.length;
    const colour = prismColours[Math.max(0, colourIndex)];
    const colourHex = prismColourHex[Math.max(0, colourIndex)];
    lowerLight.color.setHex(colour);
    rimLight.color.setHex(colour);
    keyLight.color.setHex(colour);
    spectralRim.color.setHex(colour);
    reflectedRim.color.setHex(colour);
    edgeMaterial.color.setHex(colour);
    flareUniforms.uTint.value.setHex(colour);
    paintSceneTitle(colourHex);
    gameLogo.style.setProperty("--prism-colour", colourHex);
  }

  flareUniforms.uTime.value = t;
  flareUniforms.uAspect.value = camera.aspect;
  if (titleTransitionStarted) {
    const titleFade = Math.min(1, Math.max(0, (t - titleTransitionAt) / 1.45));
    titleMaterial.opacity = titleFade;
    const reflectionFade = Math.min(1, Math.max(0, (t - titleTransitionAt - 2.0) / 1.8));
    internalReflections.forEach(reflection => {
      reflection.material.opacity = reflection.userData.targetOpacity * reflectionFade;
    });

    // A broad flare blooms across the whole screen, then disappears again.
    // The intervals vary slightly so it feels like an occasional light event.
    const flareElapsed = Math.max(0, t - titleTransitionAt - 3.0);
    const flareCycle = flareElapsed % 8.4;
    const flareIn = Math.min(1, flareCycle / 0.7);
    const flareOut = Math.min(1, Math.max(0, (2.3 - flareCycle) / 0.9));
    const flareWindow = flareCycle < 2.3 ? Math.min(flareIn, flareOut) : 0;
    flareUniforms.uPulse.value = flareWindow * flareWindow * (3 - 2 * flareWindow);
  } else {
    flareUniforms.uPulse.value = 0;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
render();
