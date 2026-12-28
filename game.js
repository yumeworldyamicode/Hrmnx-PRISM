import * as THREE from "three";

const translations = {
  en: {
    languageEyebrow: "A STORY BEYOND PERCEPTION",
    chooseLanguage: "Choose your language",
    languageDescription: "Select the language you would like to experience the story in.",
    titleEyebrow: "AN INTERACTIVE STORY",
    tagline: "Some truths only appear when light is divided.",
    newGame: "New Game",
    continue: "Continue",
    settings: "Settings",
    settingsEyebrow: "PREFERENCES",
    languageLabel: "Language",
    back: "Back",
    prototypeLabel: "PROLOGUE · PROTOTYPE",
    narrator: "Narration",
    continueStory: "Continue ›",
    returnMenu: "Return to title",
    opening: [
      "The first scene is being prepared.",
      "The story, characters and soundtrack will be added as the narrative prototype takes shape."
    ]
  },
  ko: {
    languageEyebrow: "인식 너머의 이야기",
    chooseLanguage: "언어를 선택해 주세요",
    languageDescription: "이야기를 감상할 언어를 선택해 주세요.",
    titleEyebrow: "인터랙티브 스토리",
    tagline: "빛이 나뉘어야만 드러나는 진실이 있다.",
    newGame: "새 게임",
    continue: "이어하기",
    settings: "설정",
    settingsEyebrow: "환경 설정",
    languageLabel: "언어",
    back: "뒤로",
    prototypeLabel: "프롤로그 · 프로토타입",
    narrator: "나레이션",
    continueStory: "계속 ›",
    returnMenu: "타이틀로 돌아가기",
    opening: [
      "첫 번째 장면을 준비하고 있습니다.",
      "이야기와 캐릭터, 사운드트랙은 내러티브 프로토타입이 완성되면서 추가될 예정입니다."
    ]
  }
};

const elements = {
  language: document.querySelector("#language-screen"),
  title: document.querySelector("#title-screen"),
  story: document.querySelector("#story-screen"),
  settings: document.querySelector("#settings-screen"),
  dialogue: document.querySelector("#dialogue-text"),
  settingsLanguage: document.querySelector("#settings-language")
};

let currentLanguage = "en";
let lineIndex = 0;

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.body.classList.toggle("lang-ko", language === "ko");
  document.querySelectorAll("[data-i18n]").forEach(node => {
    const key = node.dataset.i18n;
    if (translations[language][key]) node.textContent = translations[language][key];
  });
  elements.settingsLanguage.value = language;
}

function showScreen(screen) {
  [elements.language, elements.title, elements.story, elements.settings].forEach(node => {
    node.hidden = node !== screen;
  });
}

function chooseLanguage(language) {
  applyLanguage(language);
  try { localStorage.setItem("prism-refraction-language", language); } catch {}
  showScreen(elements.title);
}

document.querySelectorAll("[data-language]").forEach(button => {
  button.addEventListener("click", () => chooseLanguage(button.dataset.language));
});

document.querySelector("#new-game").addEventListener("click", () => {
  lineIndex = 0;
  renderDialogue();
  showScreen(elements.story);
});

document.querySelector("#next-line").addEventListener("click", () => {
  lineIndex += 1;
  if (lineIndex >= translations[currentLanguage].opening.length) {
    showScreen(elements.title);
    return;
  }
  renderDialogue();
});

document.querySelector("#return-menu").addEventListener("click", () => showScreen(elements.title));
document.querySelector("#open-settings").addEventListener("click", () => showScreen(elements.settings));
document.querySelector("#back-title").addEventListener("click", () => showScreen(elements.title));
elements.settingsLanguage.addEventListener("change", event => {
  applyLanguage(event.target.value);
  try { localStorage.setItem("prism-refraction-language", currentLanguage); } catch {}
});

function renderDialogue() {
  elements.dialogue.textContent = translations[currentLanguage].opening[lineIndex];
}

try {
  const savedLanguage = localStorage.getItem("prism-refraction-language");
  if (savedLanguage && translations[savedLanguage]) {
    applyLanguage(savedLanguage);
    showScreen(elements.title);
  } else {
    showScreen(elements.language);
  }
} catch {
  showScreen(elements.language);
}

// Initial procedural 3D environment. This is a lighting and composition
// prototype; production character and chapel assets will replace these meshes.
const canvas = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#17121a");
scene.fog = new THREE.FogExp2("#17121a", 0.045);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
camera.position.set(0, 3.2, 10.8);
camera.lookAt(0, 2.2, -3.4);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight("#b7a5c1", "#211722", 1.05));
const moonLight = new THREE.DirectionalLight("#b8a4c7", 1.2);
moonLight.position.set(-5, 8, 4);
scene.add(moonLight);

const stone = new THREE.MeshStandardMaterial({ color: "#514650", roughness: .88 });
const darkStone = new THREE.MeshStandardMaterial({ color: "#29232d", roughness: .92 });
const wood = new THREE.MeshStandardMaterial({ color: "#30202a", roughness: .76 });
const gold = new THREE.MeshStandardMaterial({ color: "#9b7952", metalness: .48, roughness: .48 });
const glassColors = ["#9b647e", "#647d91", "#a58b60", "#74647f"];

function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

// Chapel floor and distant wall.
box(22, .35, 30, darkStone, 0, -.2, -5);
box(22, 12, .5, stone, 0, 5.7, -13.8);
box(22, .5, 30, darkStone, 0, 11.5, -5);

// Side walls and repeated pillars.
box(.5, 10, 30, darkStone, -10.8, 5, -5);
box(.5, 10, 30, darkStone, 10.8, 5, -5);
for (const x of [-8.2, -5.2, 5.2, 8.2]) {
  for (const z of [-11, -5, 1]) {
    box(.65, 8.2, .65, stone, x, 4, z);
    box(1.05, .45, 1.05, gold, x, 8.15, z);
    box(.95, .35, .95, gold, x, .1, z);
  }
}

// Raised altar at the far end.
box(4.4, .55, 1.8, wood, 0, .35, -10.8);
box(3.9, .18, 1.5, gold, 0, .72, -10.8);
box(.18, 2.1, .18, gold, 0, 1.9, -11.1);
box(.9, .18, .18, gold, 0, 2.55, -11.1);

// Tall stained-glass panels.
for (let i = 0; i < 4; i++) {
  const pane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 3.8),
    new THREE.MeshBasicMaterial({ color: glassColors[i], transparent: true, opacity: .66, side: THREE.DoubleSide })
  );
  pane.position.set(-4.2 + i * 2.8, 6.1, -13.48);
  scene.add(pane);
  box(1.25, .1, .12, gold, -4.2 + i * 2.8, 4.15, -13.35);
  box(1.25, .1, .12, gold, -4.2 + i * 2.8, 8.05, -13.35);
}

// Candle clusters with warm animated point lights.
const candleLights = [];
for (const x of [-6.4, -3.2, 3.2, 6.4]) {
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(.055, .07, .42, 8),
    new THREE.MeshStandardMaterial({ color: "#d8c6a9", roughness: .8 })
  );
  candle.position.set(x, .35, -4.2);
  scene.add(candle);
  const flame = new THREE.PointLight("#e9a86f", 2.1, 6, 2);
  flame.position.set(x, .72, -4.2);
  scene.add(flame);
  candleLights.push(flame);
}

// Dust motes.
const dustGeometry = new THREE.BufferGeometry();
const dustPositions = new Float32Array(180 * 3);
for (let i = 0; i < 180; i++) {
  dustPositions[i * 3] = (Math.random() - .5) * 16;
  dustPositions[i * 3 + 1] = Math.random() * 8;
  dustPositions[i * 3 + 2] = -12 + Math.random() * 16;
}
dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: "#e5c7d8", size: .035, transparent: true, opacity: .55 }));
scene.add(dust);

function resize() {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  camera.position.x = Math.sin(t * .12) * .12;
  camera.position.y = 3.2 + Math.sin(t * .19) * .045;
  camera.lookAt(0, 2.2, -3.4);
  candleLights.forEach((light, i) => {
    light.intensity = 1.7 + Math.sin(t * 4.1 + i * 1.7) * .28 + Math.sin(t * 8.3 + i) * .12;
  });
  dust.rotation.y = t * .012;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
