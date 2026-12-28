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
let chapterOneActive = false;
let chapterOneLine = -1;
let church = null;
let cutsceneStartedAt = 0;
let cutsceneVoice = null;
let pyreClassicalTheme = null;
let chapterTypingPosition = 0;
let chapterTypingText = "";
let chapterTypingLastSound = 0;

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
  if (chapterOneActive) {
    advanceChapterOne();
    return;
  }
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
  titleTransitionStarted = true;
  window.setTimeout(() => {
    introScreen.hidden = true;
    document.querySelector("#game-shell").classList.add("title-active");
  }, 1100);
}

newGameButton.addEventListener("click", startChapterOne);


const chapterOneLines = {
  en: ["This... church...", "The Refraction is near, we'll all be demolished."],
  ko: ["이... 교회...", "리프랙션이 가까워. 우리 모두 무너지고 말 거야."]
};

function makeSurfaceTexture(base, seed, scale = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0,0,512,512);
  let state = seed >>> 0;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i=0;i<18000;i++) {
    const v = Math.floor(random()*55);
    ctx.fillStyle = random() > .5 ? `rgba(255,255,255,${v/500})` : `rgba(0,0,0,${v/430})`;
    const size = 1 + random()*4;
    ctx.fillRect(random()*512,random()*512,size,size);
  }
  for (let i=0;i<90;i++) {
    ctx.strokeStyle = `rgba(20,18,17,${.025+random()*.045})`;
    ctx.lineWidth = 1+random()*2;
    ctx.beginPath();
    const x=random()*512,y=random()*512;
    ctx.moveTo(x,y); ctx.lineTo(x+(random()-.5)*95,y+(random()-.5)*95); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(scale,scale);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(),8);
  return texture;
}

function buildChurch() {
  church = new THREE.Group();
  const stoneMap = makeSurfaceTexture("#77716a", 19, 2.5);
  const floorMap = makeSurfaceTexture("#343238", 31, 3.2);
  const woodMap = makeSurfaceTexture("#493328", 47, 2);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xc3b9a9, roughness: .92, bumpMap: stoneMap, bumpScale: .055 });
  const darkStone = new THREE.MeshStandardMaterial({ map: floorMap, color: 0xaaa5a4, roughness: .96, bumpMap: floorMap, bumpScale: .08 });
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, color: 0xb18a69, roughness: .72, bumpMap: woodMap, bumpScale: .035 });
  const trim = new THREE.MeshStandardMaterial({ color:0x3c3431, roughness:.88 });
  const glassMats = [
    new THREE.MeshPhysicalMaterial({color:0x8e3542, roughness:.22, metalness:.08, transmission:.12, emissive:0x351016, emissiveIntensity:.3}),
    new THREE.MeshPhysicalMaterial({color:0x385d82, roughness:.2, metalness:.08, transmission:.12, emissive:0x10243b, emissiveIntensity:.3}),
    new THREE.MeshPhysicalMaterial({color:0xb08a45, roughness:.22, metalness:.08, transmission:.1, emissive:0x3b2b0d, emissiveIntensity:.25}),
    new THREE.MeshPhysicalMaterial({color:0x527451, roughness:.22, metalness:.08, transmission:.1, emissive:0x172b18, emissiveIntensity:.25})
  ];
  const addBox = (w,h,d,x,y,z,mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; church.add(m); return m;
  };
  // Broad stone nave, tiled floor, and heavy masonry walls.
  addBox(13,.38,30,0,-.2,-8,darkStone);
  addBox(13,.12,30,0,.03,-8,trim);
  for(let x=-5.4;x<=5.4;x+=1.8) for(let z=-22;z<=5;z+=2.2)
    addBox(1.72,.035,2.12,x,.015,z,darkStone);
  addBox(13,.45,5,0,.18,-19,stone);
  addBox(12,.35,4,0,.12,6,stone);
  addBox(.72,8.5,30,-6.25,3.8,-8,stone);
  addBox(.72,8.5,30,6.25,3.8,-8,stone);
  addBox(13,.7,30,0,8,-8,darkStone);
  // Repeated vault ribs, pilasters, and moulded capitals.
  for(let z=4;z>=-20;z-=4){
    const ribMat=new THREE.MeshStandardMaterial({color:0x554d49,roughness:.88});
    const left=new THREE.Mesh(new THREE.BoxGeometry(.32,8,.32),ribMat);
    left.position.set(-5.4,4,z);left.rotation.z=-.68;left.castShadow=true;church.add(left);
    const right=left.clone();right.position.x=5.4;right.rotation.z=.68;church.add(right);
    addBox(.9,.28,.8,-5.45,7.45,z,trim); addBox(.9,.28,.8,5.45,7.45,z,trim);
    addBox(11,.22,.32,0,7.72,z,ribMat);
  }
  // Tall lancet-like stained glass panels with dark lead divisions.
  for(let z=2,i=0;z>=-18;z-=5,i++){
    for(const x of [-5.86,5.86]){
      addBox(.1,3.4,1.55,x,4.7,z,glassMats[i%glassMats.length]);
      addBox(.14,3.65,.1,x,4.7,z,trim);
      addBox(.14,.1,1.7,x,4.7,z,trim);
      addBox(.14,.1,1.7,x,3.85,z,trim);
      addBox(.14,.1,1.7,x,5.55,z,trim);
      addBox(.14,3.4,.09,x,4.7,z-.5,trim);
      addBox(.14,3.4,.09,x,4.7,z+.5,trim);
    }
  }
  // Pews with individual legs, backrests, and worn timber surfaces.
  for(let z=4;z>=-11;z-=2.2){
    for(const x of [-3.35,3.35]){
      addBox(2.5,.18,.72,x,1.05,z,wood);
      addBox(2.5,.92,.16,x,1.5,z-.28,wood);
      for(const dx of [-1.05,1.05]){
        addBox(.16,.95,.58,x+dx,.52,z,wood);
        addBox(.18,.16,.78,x+dx,.12,z,wood);
      }
    }
  }
  // Sanctuary, altar, candles and a restrained brass cross.
  addBox(3.1,.22,1.35,0,1.43,-20.4,trim);
  addBox(2.8,1.15,1.1,0,.8,-20.4,stone);
  addBox(2.9,.12,1.2,0,1.4,-20.4,trim);
  addBox(.22,2.1,.22,0,2.55,-21.5,trim);
  addBox(1.25,.22,.22,0,2.85,-21.5,trim);
  const candleMat=new THREE.MeshStandardMaterial({color:0xe1d6b7,roughness:.8,emissive:0x392d1a,emissiveIntensity:.15});
  for(const x of [-1.1,1.1]){
    const candle=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.38,12),candleMat);
    candle.position.set(x,1.75,-20.35);church.add(candle);
    const flame=new THREE.PointLight(0xffc98a,.28,3);flame.position.set(x,2.05,-20.35);church.add(flame);
  }
  const warm=new THREE.PointLight(0xc5a77c,2.2,18,1.8);warm.position.set(0,4,-18);church.add(warm);
  const cool=new THREE.PointLight(0x8097c4,1.1,22,1.5);cool.position.set(0,6,-5);church.add(cool);
  const ambient=new THREE.AmbientLight(0x9ca5c0,.22);church.add(ambient);
  scene.add(church);church.visible=false;
}
function startChapterOne() {
  titleMenu.hidden = true;
  settingsPanel.hidden = true;
  newGamePanel.hidden = true;
  titleScreen.classList.remove("visible");
  titleScreen.hidden = true;
  document.querySelector("#game-shell").classList.remove("title-active");
  prism.visible = false;
  switchToPyreClassical();
  if (!church) buildChurch();
  church.visible = true;
  chapterOneActive = true;
  chapterOneLine = -1;
  introScreen.hidden = false;
  introScreen.classList.remove("leaving");
  passageNode.textContent = "";
  document.querySelector("#speaker-name").textContent = "???";
  nextButton.hidden = true;
  nextButton.disabled = true;
  cutsceneStartedAt = performance.now();
  camera.position.set(0.1,2.1,5.8);
  camera.lookAt(0,2,-12);
  window.setTimeout(() => {
    if (!chapterOneActive || chapterOneLine !== -1) return;
    showChapterOneLine(0);
  }, 5000);
}

function showChapterOneLine(index) {
  window.clearTimeout(typingTimer);
  chapterOneLine = index;
  const lines = chapterOneLines[language];
  chapterTypingText = lines[index];
  chapterTypingPosition = 0;
  chapterTypingLastSound = 0;
  passageNode.textContent = "";
  passageNode.lang = language;
  nextButton.textContent = index === lines.length - 1
    ? (language === "ko" ? "계속" : "CONTINUE")
    : (language === "ko" ? "다음" : "NEXT");
  nextButton.hidden = false;
  nextButton.disabled = true;
  if (cutsceneVoice) {
    cutsceneVoice.pause();
    cutsceneVoice.currentTime = 0;
  }
  const lang = language === "ko" ? "ko" : "en";
  cutsceneVoice = new Audio(`./assets/audio/chapter-1/line-0${index+1}-${lang}.mp3`);
  cutsceneVoice.preload = "auto";
  cutsceneVoice.play().catch(() => {});
  typeChapterCharacter();
}

function typeChapterCharacter() {
  if (!chapterOneActive) return;
  if (chapterTypingPosition >= chapterTypingText.length) {
    nextButton.disabled = false;
    return;
  }
  const character = chapterTypingText[chapterTypingPosition++];
  passageNode.textContent += character;
  const now = performance.now();
  if (!/\\s/.test(character) && now - chapterTypingLastSound > 38) {
    playClick();
    chapterTypingLastSound = now;
  }
  typingTimer = window.setTimeout(typeChapterCharacter, language === "ko" ? 62 : 48);
}

function switchToPyreClassical() {
  const outgoing = rayeTheme;
  const targetVolume = Number(musicVolume.value) / 100;
  const startPyre = () => {
    if (pyreClassicalTheme) {
      pyreClassicalTheme.pause();
      pyreClassicalTheme.currentTime = 0;
    }
    pyreClassicalTheme = new Audio("./assets/audio/pyre-classical-theme.mp3");
    pyreClassicalTheme.loop = true;
    pyreClassicalTheme.volume = targetVolume;
    pyreClassicalTheme.preload = "auto";
    pyreClassicalTheme.play().catch(() => {
      console.warn("PYRE classical theme could not play. Expected ./assets/audio/pyre-classical-theme.mp3");
    });
  };
  if (!outgoing || outgoing.paused) {
    startPyre();
    return;
  }
  const initialVolume = outgoing.volume;
  const began = performance.now();
  const duration = 1800;
  const fade = () => {
    const progress = Math.min(1, (performance.now() - began) / duration);
    outgoing.volume = initialVolume * (1 - progress);
    if (progress < 1) window.setTimeout(fade, 30);
    else {
      outgoing.pause();
      outgoing.currentTime = 0;
      startPyre();
    }
  };
  fade();
}

function advanceChapterOne() {
  if (chapterOneLine === 0) {
    showChapterOneLine(1);
    return;
  }
  window.clearTimeout(typingTimer);
  if (cutsceneVoice) cutsceneVoice.pause();
  chapterOneActive = false;
  // Chapter 1's opening cutscene is complete; leave the church scene in place
  // until the next scene is authored.
  nextButton.hidden = true;
  passageNode.textContent = "";
  document.querySelector("#speaker-name").textContent = "";
}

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
  if (rayeTheme && !rayeTheme.paused) rayeTheme.volume = volume;
  if (pyreClassicalTheme && !pyreClassicalTheme.paused) pyreClassicalTheme.volume = volume;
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
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
pmrem.dispose();


scene.add(new THREE.AmbientLight(0xb9c6e8, 0.28));

const keyLight = new THREE.DirectionalLight(0xf4f5ff, 2.0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048,2048);
keyLight.shadow.camera.left = -16; keyLight.shadow.camera.right = 16;
keyLight.shadow.camera.top = 16; keyLight.shadow.camera.bottom = -16;
keyLight.shadow.bias = -0.00025;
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

buildChurch();
const clock = new THREE.Clock();
function render() {
  const t = clock.getElapsedTime();

  if (!chapterOneActive) {
    // Keep the prism fixed in place; only its subtle rotation continues.
    prism.rotation.y = Math.sin(t * 0.22) * 0.22 + t * 0.035;
    prism.rotation.x = Math.sin(t * 0.17) * 0.045;
  } else {
    // Slow establishing sweep across the empty nave, then settle toward the altar.
    const elapsed = (performance.now() - cutsceneStartedAt) / 1000;
    const sweep = Math.min(1, elapsed / 12);
    camera.position.x = 0.1 + Math.sin(sweep * Math.PI * 1.2) * 1.15;
    camera.position.y = 2.15 + Math.sin(sweep * Math.PI) * 0.22;
    camera.position.z = 5.8 - sweep * 1.1;
    camera.lookAt(Math.sin(sweep * Math.PI * 1.4) * 0.55, 2.2, -12 - sweep * 2.2);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(render);
}
render();
