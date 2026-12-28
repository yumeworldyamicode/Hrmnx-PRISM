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

function makeSurfaceTexture(base, seed, scale = 1, finish = "stone") {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = base;
  ctx.fillRect(0,0,size,size);
  let state = seed >>> 0;
  const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };

  // Multi-scale mineral grain / timber fibres rather than uniform pixel noise.
  for (let layer=0; layer<4; layer++) {
    const count = finish === "wood" ? 1500 : 5200;
    for (let i=0;i<count;i++) {
      const alpha = .012 + random()*.055;
      const light = random() > .52;
      ctx.fillStyle = light ? `rgba(238,229,211,${alpha})` : `rgba(13,12,11,${alpha})`;
      if (finish === "wood") {
        const x=random()*size, y=random()*size;
        ctx.fillRect(x,y, 4+random()*70, .5+random()*2.2);
      } else {
        const s = 1 + random() * (layer===0 ? 2 : 8);
        ctx.fillRect(random()*size,random()*size,s,s);
      }
    }
  }
  // Fine, branching hairline fractures in the stone; long directional grain in timber.
  if (finish !== "wood") {
    for(let i=0;i<190;i++) {
      let x=random()*size, y=random()*size;
      ctx.strokeStyle=`rgba(27,24,21,${.035+random()*.075})`;
      ctx.lineWidth=.5+random()*1.7;
      ctx.beginPath();ctx.moveTo(x,y);
      for(let j=0;j<3+Math.floor(random()*6);j++){
        x+=(random()-.5)*38;y+=(random()-.5)*25;ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    // Subtle cloudy deposits prevent the stone from reading as a flat tiled pattern.
    for(let i=0;i<70;i++){
      const radius=18+random()*95;
      const g=ctx.createRadialGradient(random()*size,random()*size,0,random()*size,random()*size,radius);
      g.addColorStop(0,`rgba(214,205,190,${.025+random()*.035})`);
      g.addColorStop(1,"rgba(214,205,190,0)");
      ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(scale,scale);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),12);

  // Derive a separate height field and tangent-space normal map from the same
  // surface pattern, so grazing light catches pores, grain and worn edges.
  const pixels=ctx.getImageData(0,0,size,size).data;
  const heightCanvas=document.createElement("canvas");
  heightCanvas.width=heightCanvas.height=size;
  const hctx=heightCanvas.getContext("2d");
  const heightImage=hctx.createImageData(size,size);
  const heightAt=(x,y)=>{
    const i=((Math.max(0,Math.min(size-1,y))*size)+Math.max(0,Math.min(size-1,x)))*4;
    return (pixels[i]+pixels[i+1]+pixels[i+2])/765;
  };
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const dx=heightAt(x+1,y)-heightAt(x-1,y);
    const dy=heightAt(x,y+1)-heightAt(x,y-1);
    const nx=-dx*5, ny=-dy*5, nz=1;
    const length=Math.hypot(nx,ny,nz);
    const i=(y*size+x)*4;
    heightImage.data[i]=Math.round((nx/length*.5+.5)*255);
    heightImage.data[i+1]=Math.round((ny/length*.5+.5)*255);
    heightImage.data[i+2]=Math.round((nz/length*.5+.5)*255);
    heightImage.data[i+3]=255;
  }
  hctx.putImageData(heightImage,0,0);
  const normal=new THREE.CanvasTexture(heightCanvas);
  normal.wrapS=normal.wrapT=THREE.RepeatWrapping;
  normal.repeat.set(scale,scale);
  normal.anisotropy=texture.anisotropy;
  const roughCanvas=document.createElement("canvas");
  roughCanvas.width=roughCanvas.height=size;
  const rctx=roughCanvas.getContext("2d");
  rctx.fillStyle=finish==="wood"?"#bcbcbc":"#e8e8e8";
  rctx.fillRect(0,0,size,size);
  for(let i=0;i<9000;i++){
    const v=Math.floor(random()*55);
    rctx.fillStyle=`rgba(${v},${v},${v},.18)`;
    rctx.fillRect(random()*size,random()*size,1+random()*5,1+random()*5);
  }
  const roughness=new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS=roughness.wrapT=THREE.RepeatWrapping;
  roughness.repeat.set(scale,scale);
  texture.userData.normalMap=normal;
  texture.userData.roughnessMap=roughness;
  return texture;
}

function buildChurch() {
  church = new THREE.Group();
  const stoneMap = makeSurfaceTexture("#77716a", 19, 2.5);
  const floorMap = makeSurfaceTexture("#343238", 31, 3.2);
  const woodMap = makeSurfaceTexture("#493328", 47, 2);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xc3b9a9, roughness: .94, roughnessMap: stoneMap.userData.roughnessMap, normalMap: stoneMap.userData.normalMap, normalScale: new THREE.Vector2(.65,.65), bumpMap: stoneMap, bumpScale: .025 });
  const darkStone = new THREE.MeshStandardMaterial({ map: floorMap, color: 0xaaa5a4, roughness: .9, roughnessMap: floorMap.userData.roughnessMap, normalMap: floorMap.userData.normalMap, normalScale: new THREE.Vector2(.8,.8), bumpMap: floorMap, bumpScale: .035 });
  const wood = new THREE.MeshStandardMaterial({ map: woodMap, color: 0xb18a69, roughness: .78, roughnessMap: woodMap.userData.roughnessMap, normalMap: woodMap.userData.normalMap, normalScale: new THREE.Vector2(.45,.9), bumpMap: woodMap, bumpScale: .018 });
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
  const archStone = new THREE.MeshStandardMaterial({ color: 0x77716b, roughness: .94, map: stoneMap, roughnessMap: stoneMap.userData.roughnessMap, normalMap: stoneMap.userData.normalMap, normalScale: new THREE.Vector2(.55,.55) });
  const moulding = new THREE.MeshStandardMaterial({ color: 0x514b47, roughness: .82 });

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
  // Hand-composed stained-glass panels: varied jewel panes, painted medallions,
  // blackened lead cames and a pointed Gothic crown on each window.
  function makeStainedGlassTexture(seed) {
    const canvas=document.createElement("canvas");canvas.width=512;canvas.height=1024;
    const ctx=canvas.getContext("2d");let state=seed>>>0;
    const rand=()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;};
    const palette=["#792d3c","#263e5a","#b08a50","#526b50","#d0c1a0","#593d55","#8b6842"];
    const lead="#242323";
    ctx.fillStyle="#262425";ctx.fillRect(0,0,512,1024);
    // Tall lancet body divided into individually coloured glass pieces.
    const cells=7;
    for(let row=0;row<cells;row++)for(let col=0;col<3;col++){
      const x=12+col*162,y=12+row*142,w=150,h=130;
      const grad=ctx.createLinearGradient(x,y,x+w,y+h);
      const colour=palette[Math.floor(rand()*palette.length)];
      grad.addColorStop(0,colour);grad.addColorStop(.48,colour);
      grad.addColorStop(1,"#17191b");
      ctx.fillStyle=grad;ctx.fillRect(x,y,w,h);
      // Irregular hand-cut pane highlights and cloudy glass inclusions.
      for(let k=0;k<22;k++){
        ctx.fillStyle=rand()>.5?"rgba(255,235,190,.09)":"rgba(10,12,18,.10)";
        ctx.beginPath();ctx.ellipse(x+rand()*w,y+rand()*h,4+rand()*26,2+rand()*14,rand()*Math.PI,0,Math.PI*2);ctx.fill();
      }
    }
    // Repeated quatrefoil / rosette medallions painted into the glass.
    for(const cy of [155,430,705,930]){
      ctx.save();ctx.translate(256,cy);
      for(let n=0;n<8;n++){
        ctx.rotate(Math.PI/4);ctx.fillStyle=palette[(n+Math.floor(seed/7))%palette.length];
        ctx.beginPath();ctx.ellipse(0,-54,28,58,0,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="#b9a77e";ctx.lineWidth=3;ctx.stroke();
      }
      ctx.beginPath();ctx.arc(0,0,35,0,Math.PI*2);ctx.fillStyle="#d0b77a";ctx.fill();
      ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fillStyle="#4a2934";ctx.fill();
      ctx.restore();
    }
    // Lead seams and perimeter are deliberately broad and slightly uneven.
    ctx.strokeStyle=lead;ctx.lineWidth=9;
    for(let x of [8,170,342,504]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1024);ctx.stroke();}
    for(let y=10;y<1024;y+=142){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();}
    ctx.lineWidth=5;
    for(let x=85;x<512;x+=85){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1024);ctx.stroke();}
    // Crown-shaped pointed head with leaded fan tracery.
    ctx.beginPath();ctx.moveTo(0,80);ctx.quadraticCurveTo(256,-85,512,80);
    ctx.strokeStyle=lead;ctx.lineWidth=18;ctx.stroke();
    for(let i=0;i<=8;i++){
      const x=28+i*57;
      ctx.beginPath();ctx.moveTo(256,35);ctx.quadraticCurveTo(x,35,x,165);
      ctx.strokeStyle=lead;ctx.lineWidth=7;ctx.stroke();
    }
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),12);
    return tex;
  }
  for(let z=2,i=0;z>=-18;z-=5,i++) for(const x of [-5.78,5.78]){
    const tex=makeStainedGlassTexture(170+i*31+(x<0?0:13));
    const glassMat=new THREE.MeshPhysicalMaterial({
      map:tex, color:0xffffff, roughness:.24, metalness:.02,
      transmission:.08, thickness:.035, ior:1.48,
      emissive:0x5c5140, emissiveMap:tex, emissiveIntensity:.42,
      side:THREE.DoubleSide
    });
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.35),glassMat);
    pane.rotation.y=x<0?Math.PI/2:-Math.PI/2;
    pane.position.set(x,4.7,z);pane.castShadow=false;pane.receiveShadow=true;church.add(pane);
    // Deep stone jambs and a moulded sill frame each opening.
    addBox(.34,3.75,.12,x,4.7,z-0.84,archStone);
    addBox(.34,3.75,.12,x,4.7,z+0.84,archStone);
    addBox(.34,.18,1.85,x,2.82,z,archStone);
    addBox(.34,.18,1.85,x,6.58,z,archStone);
    // Narrow leaded vertical bars sit just in front of the glazing.
    for(const dz of [-.5,0,.5]) addBox(.035,3.32,.035,x+(x<0?.075:-.075),4.7,z+dz,trim);
    for(const y of [3.65,4.7,5.75]) addBox(.035,.035,1.5,x+(x<0?.075:-.075),y,z,trim);
  }
  // Sculpted timber pews: bevelled seat boards, shaped backrests, turned supports and carved end panels.
  const pewEdge = new THREE.MeshStandardMaterial({color:0x2d1d16,map:woodMap,roughness:.72,normalMap:woodMap.userData.normalMap});
  function roundedBoard(w,h,d,r,mat){
    const s=new THREE.Shape();
    s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.025,curveSegments:8});
    g.computeVertexNormals();return new THREE.Mesh(g,mat);
  }
  function turnedPost(x,y,z,height=.92){
    const profile=[[.0,.0],[.12,.03],[.14,.1],[.095,.17],[.085,.25],[.13,.32],[.11,.39],[.085,.48],[.09,.58],[.14,.66],[.12,.73],[.085,.82],[.1,.9],[.13,.95],[.0,1]];
    const points=profile.map(([rad,t])=>new THREE.Vector2(rad,t*height));
    const mesh=new THREE.Mesh(new THREE.LatheGeometry(points,16),pewEdge);
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;church.add(mesh);return mesh;
  }
  for(let z=4;z>=-11;z-=2.2) for(const x of [-3.35,3.35]){
    const seat=roundedBoard(2.55,.18,.78,.09,wood);
    seat.position.set(x-1.275,1.03,z-.39);seat.castShadow=true;seat.receiveShadow=true;church.add(seat);
    // Gently swept backrest with a curved shoulder and shaped upper crest.
    const backShape=new THREE.Shape();
    backShape.moveTo(-1.27,0);backShape.lineTo(1.27,0);backShape.lineTo(1.27,.68);
    backShape.quadraticCurveTo(1.18,.92,.92,.94);backShape.quadraticCurveTo(0,1.02,-.92,.94);
    backShape.quadraticCurveTo(-1.18,.92,-1.27,.68);backShape.closePath();
    const backGeo=new THREE.ExtrudeGeometry(backShape,{depth:.13,bevelEnabled:true,bevelSegments:4,bevelSize:.035,bevelThickness:.025,curveSegments:12});
    const back=new THREE.Mesh(backGeo,wood);back.position.set(x,1.22,z-.38);back.castShadow=true;back.receiveShadow=true;church.add(back);
    // Raised central crest panel and recessed-looking vertical carved fields.
    const inset=roundedBoard(1.72,.59,.035,.16,pewEdge);
    inset.position.set(x-.86,1.42,z-.425);church.add(inset);
    for(const dx of [-.78,-.39,0,.39,.78]){
      const flute=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.54,8),pewEdge);
      flute.position.set(x+dx,1.55,z-.46);church.add(flute);
    }
    for(const dx of [-1.12,1.12]){
      turnedPost(x+dx,.12,z-.04,.98);
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,.13,12),pewEdge);
      foot.position.set(x+dx,.1,z);church.add(foot);
    }
    // Carved scroll-shaped end cheeks, modelled as continuous rounded curves.
    for(const dx of [-1.25,1.25]){
      const pts=[];
      for(let k=0;k<=24;k++){
        const t=k/24,a=t*Math.PI*2;
        const rad=.22*(1-.45*t);
        pts.push(new THREE.Vector3(x+dx+Math.cos(a)*rad,1.18+t*.43,z-.42+Math.sin(a)*.045));
      }
      const scroll=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,.025,8,false),pewEdge);
      scroll.castShadow=true;church.add(scroll);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),wood);
      cap.position.set(x+dx,2.1,z-.38);cap.scale.set(1,.7,1);church.add(cap);
    }
  }
  // A richly woven central runner, inspired by the reference church's carpet.
  const carpetCanvas=document.createElement("canvas");
  carpetCanvas.width=512;carpetCanvas.height=1024;
  const carpetCtx=carpetCanvas.getContext("2d");
  carpetCtx.fillStyle="#48252b";carpetCtx.fillRect(0,0,512,1024);
  carpetCtx.fillStyle="#9a7548";carpetCtx.fillRect(18,0,18,1024);carpetCtx.fillRect(476,0,18,1024);
  carpetCtx.fillStyle="#c2a16a";carpetCtx.fillRect(43,0,5,1024);carpetCtx.fillRect(464,0,5,1024);
  for(let y=28;y<1024;y+=92){
    carpetCtx.save();carpetCtx.translate(256,y);carpetCtx.rotate(Math.PI/4);
    carpetCtx.fillStyle="#8a4b4d";carpetCtx.fillRect(-28,-28,56,56);
    carpetCtx.strokeStyle="#d0ad70";carpetCtx.lineWidth=5;carpetCtx.strokeRect(-23,-23,46,46);
    carpetCtx.fillStyle="#d0ad70";carpetCtx.beginPath();carpetCtx.arc(0,0,8,0,Math.PI*2);carpetCtx.fill();
    carpetCtx.restore();
    carpetCtx.strokeStyle="rgba(210,178,119,.7)";carpetCtx.lineWidth=3;
    carpetCtx.beginPath();carpetCtx.moveTo(60,y+45);carpetCtx.lineTo(452,y+45);carpetCtx.stroke();
  }
  const carpetTexture=new THREE.CanvasTexture(carpetCanvas);
  carpetTexture.colorSpace=THREE.SRGBColorSpace;
  carpetTexture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),12);
  const carpetMat=new THREE.MeshStandardMaterial({map:carpetTexture,roughness:1});
  const carpet=new THREE.Mesh(new THREE.PlaneGeometry(2.35,25.5),carpetMat);
  carpet.rotation.x=-Math.PI/2;carpet.position.set(0,.18,-7.2);
  carpet.receiveShadow=true;church.add(carpet);

  // Layered altar steps give the sanctuary a more deliberate architectural rise.
  addBox(4.5,.22,2.55,0,.24,-19.35,archStone);
  addBox(4.05,.2,2.15,0,.45,-19.72,stone);
  addBox(3.55,.16,1.72,0,.63,-20.02,archStone);
  for(const x of [-1.9,1.9]){
    const stepEdge=new THREE.Mesh(new THREE.BoxGeometry(.055,.22,2.45),moulding);
    stepEdge.position.set(x,.36,-19.35);church.add(stepEdge);
  }

  // Suspended antique lanterns: chain links, turned brass collars, glass body and warm cores.
  const lampMetal=new THREE.MeshStandardMaterial({color:0x5b4630,metalness:.78,roughness:.3});
  const lampGlass=new THREE.MeshPhysicalMaterial({color:0x9b8052,transparent:true,opacity:.32,roughness:.18,metalness:.08,transmission:.35,emissive:0x6b421d,emissiveIntensity:.22});
  for(const z of [-2,-9,-16]){
    const chainCurve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,8.05,z),new THREE.Vector3(0,7.72,z),
      new THREE.Vector3(0,7.38,z),new THREE.Vector3(0,7.12,z)
    ]);
    church.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve,18,.025,8,false),lampMetal));
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,20),lampMetal);
    collar.position.set(0,7.08,z);church.add(collar);
    const lampProfile=[[0,0],[.12,.04],[.2,.15],[.28,.36],[.24,.56],[.15,.72],[.1,.82],[0,.84]].map(([r,y])=>new THREE.Vector2(r,y));
    const lampBody=new THREE.Mesh(new THREE.LatheGeometry(lampProfile,20),lampGlass);
    lampBody.position.set(0,6.18,z);lampBody.castShadow=true;church.add(lampBody);
    const lowerRing=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,8,20),lampMetal);
    lowerRing.position.set(0,6.18,z);church.add(lowerRing);
    const crown=new THREE.Mesh(new THREE.ConeGeometry(.19,.2,12),lampMetal);
    crown.position.set(0,7.03,z);church.add(crown);
    const glow=new THREE.PointLight(0xffd49a,5,8,1.7);
    glow.position.set(0,6.62,z);church.add(glow);
  }

  // Shared brass material for the altar's decorative arch details.
  const brass = new THREE.MeshStandardMaterial({color:0x8e7547,metalness:.72,roughness:.28});
  // Sculpted altar: chamfered mensa, recessed Gothic panels and a stepped stone plinth.
  const altarBody=roundedBoard(2.72,1.12,1.02,.12,stone);
  altarBody.position.set(-1.36,.34,-20.91);altarBody.castShadow=true;altarBody.receiveShadow=true;church.add(altarBody);
  const altarTop=roundedBoard(3.08,.18,1.32,.1,pewEdge);
  altarTop.position.set(-1.54,1.42,-21.06);altarTop.castShadow=true;church.add(altarTop);
  for(let x=-.94;x<=.95;x+=.63){
    const panel=new THREE.Mesh(new THREE.BoxGeometry(.48,.68,.035),moulding);
    panel.position.set(x,.82,-19.865);church.add(panel);
    const insetPanel=new THREE.Mesh(new THREE.BoxGeometry(.39,.58,.045),stone);
    insetPanel.position.set(x,.82,-19.84);church.add(insetPanel);
    // Small pointed arch motif on each altar panel.
    const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x-.18,1.0,-19.8),new THREE.Vector3(x,.1+1.18,-19.8),new THREE.Vector3(x+.18,1.0,-19.8));
    const arch=new THREE.Mesh(new THREE.TubeGeometry(curve,16,.018,6,false),brass);
    church.add(arch);
  }
  // Carved altar-foot mouldings and a slender metal processional cross.
  addBox(2.95,.12,1.18,0,.38,-20.4,pewEdge);
  const crossMat=new THREE.MeshStandardMaterial({color:0x8e7547,metalness:.78,roughness:.24});
  const crossStem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,2.15,12),crossMat);
  crossStem.position.set(0,2.58,-21.56);church.add(crossStem);
  const crossBar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.22,12),crossMat);
  crossBar.rotation.z=Math.PI/2;crossBar.position.set(0,2.87,-21.56);church.add(crossBar);
  const candleMat=new THREE.MeshStandardMaterial({color:0xe1d6b7,roughness:.8,emissive:0x392d1a,emissiveIntensity:.15});
  for(const x of [-1.1,1.1]){
    const candle=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.38,12),candleMat);
    candle.position.set(x,1.75,-20.35);church.add(candle);
    const flame=new THREE.PointLight(0xffc98a,.28,3);flame.position.set(x,2.05,-20.35);church.add(flame);
  }
  const warm=new THREE.PointLight(0xc5a77c,38,18,1.8);warm.position.set(0,4,-18);church.add(warm);
  const cool=new THREE.PointLight(0x8097c4,22,22,1.5);cool.position.set(0,6,-5);church.add(cool);
  const ambient=new THREE.AmbientLight(0x9ca5c0,.42);church.add(ambient);
  // Replace the crude flat ceiling silhouette with a deep Gothic rib vault.
  // Each bay is built from curved masonry ribs rather than flat rectangular beams.
  const makeRib = (points, radius, material) => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 10, false), material);
    mesh.castShadow = true; mesh.receiveShadow = true; church.add(mesh); return mesh;
  };
  // Pointed transverse arches and paired diagonal vault ribs in every bay.
  for (let z = 5; z >= -19; z -= 4) {
    const springY = 5.85, crownY = 8.15, half = 5.65;
    makeRib([[-half,springY,z],[-4.7,6.65,z],[-3.4,7.45,z],[-1.8,7.95,z],[0,crownY,z],[1.8,7.95,z],[3.4,7.45,z],[4.7,6.65,z],[half,springY,z]], .19, archStone);
    makeRib([[-half,springY,z],[-3.9,6.75,z],[-1.8,7.65,z],[0,crownY,z],[1.8,7.65,z],[3.9,6.75,z],[half,springY,z]], .105, moulding);
    // longitudinal ridge and secondary ribs create a visibly deep timber-and-stone roof.
    if (z > -19) {
      makeRib([[0,8.05,z],[0,8.08,z-2],[0,8.05,z-4]], .105, moulding);
      for (const side of [-1,1]) {
        makeRib([[0,8.12,z],[side*2.7,7.55,z-1.9],[side*5.45,5.95,z-4]], .095, archStone);
        makeRib([[0,8.12,z],[side*2.7,7.55,z+1.9],[side*5.45,5.95,z+4]], .095, archStone);
      }
    }
  }
  // Carved Gothic piers: octagonal shafts, moulded bases and layered capitals.
  const capitalStone = new THREE.MeshStandardMaterial({color:0x8a8278,map:stoneMap,roughness:.92,normalMap:stoneMap.userData.normalMap,normalScale:new THREE.Vector2(.45,.45)});
  const leafStone = new THREE.MeshStandardMaterial({color:0x696159,roughness:.9});
  for (const x of [-5.45,5.45]) for (let z=5;z>=-19;z-=4) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.48,.53,.2,8),archStone);
    base.position.set(x,.22,z);base.castShadow=true;base.receiveShadow=true;church.add(base);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(.36,.075,8,8),moulding);
    torus.rotation.x=Math.PI/2;torus.position.set(x,.48,z);church.add(torus);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.285,.34,5.05,8,1),capitalStone);
    shaft.position.set(x,3.12,z);shaft.castShadow=true;shaft.receiveShadow=true;church.add(shaft);
    // Fine vertical flutes catch the window light along the stone shaft.
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      const flute=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,4.55,6),moulding);
      flute.position.set(x+Math.cos(a)*.281,3.12,z+Math.sin(a)*.281);
      flute.castShadow=true;church.add(flute);
    }
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.38,.31,.22,8),moulding);
    neck.position.set(x,5.72,z);church.add(neck);
    const abacus=new THREE.Mesh(new THREE.CylinderGeometry(.57,.4,.24,8),capitalStone);
    abacus.position.set(x,5.96,z);abacus.castShadow=true;church.add(abacus);
    const upper=new THREE.Mesh(new THREE.CylinderGeometry(.52,.57,.13,8),moulding);
    upper.position.set(x,6.14,z);church.add(upper);
    // Stylised carved leaf bosses around the capital, kept shallow like worn stone carving.
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      const leafShape=new THREE.Shape();
      leafShape.moveTo(0,0);leafShape.quadraticCurveTo(-.12,.18,-.045,.43);
      leafShape.quadraticCurveTo(0,.5,.045,.43);leafShape.quadraticCurveTo(.12,.18,0,0);
      const leafGeo=new THREE.ShapeGeometry(leafShape,8);
      const leaf=new THREE.Mesh(leafGeo,leafStone);
      leaf.position.set(x+Math.cos(a)*.39,5.78,z+Math.sin(a)*.39);
      leaf.rotation.y=-a;leaf.scale.set(.85,.85,.85);church.add(leaf);
    }
    // Projecting impost mouldings visually connect each pier to the vault ribs.
    const impost=new THREE.Mesh(new THREE.CylinderGeometry(.62,.48,.16,8),archStone);
    impost.position.set(x,6.28,z);impost.castShadow=true;church.add(impost);
  }
  // Deep window reveals, stone mullions and tracery-like pointed tops.
  for (let z=2;z>=-18;z-=5) for (const x of [-5.78,5.78]) {
    addBox(.25,3.9,1.95,x,4.7,z,archStone);
    for (const dz of [-.68,0,.68]) addBox(.08,3.15,.055,x + (x<0?.13:-.13),4.72,z+dz,trim);
    for (const y of [3.15,4.05,4.95,5.85]) addBox(.08,.055,1.72,x + (x<0?.13:-.13),y,z,trim);
    // Fine pointed lancet ribs in front of the glazing.
    const xx=x + (x<0?.19:-.19);
    makeRib([[xx,5.95,z-.78],[xx,6.25,z-.48],[xx,6.43,z],[xx,6.25,z+.48],[xx,5.95,z+.78]],.045,moulding);
  }
  // Individual floor slabs with bevelled edges and irregular seams.
  const slabMat = new THREE.MeshStandardMaterial({ color:0x817b75, map:floorMap, roughness:.9, roughnessMap:floorMap.userData.roughnessMap, normalMap:floorMap.userData.normalMap, normalScale:new THREE.Vector2(.9,.9), bumpMap:floorMap, bumpScale:.025 });
  for (let row=0;row<14;row++) for(let col=0;col<5;col++) {
    const x=(col-2)*2.35, z=4.5-row*2.05;
    const slab=new THREE.Mesh(new THREE.BoxGeometry(2.28,.07,1.98),slabMat);
    slab.position.set(x,.12,z);slab.receiveShadow=true;slab.castShadow=true;church.add(slab);
  }
  // Fine timber rails, end caps and repeated carved divisions on the pew backs.
  const pewDetail = new THREE.MeshStandardMaterial({color:0x241b17,roughness:.7});
  for(let z=4;z>=-11;z-=2.2) for(const x of [-3.35,3.35]) {
    addBox(2.48,.055,.055,x,1.94,z-.365,pewDetail);
    for(let k=-4;k<=4;k++) {
      const finial=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),wood);
      finial.position.set(x+k*.27,2.01,z-.36); church.add(finial);
    }
    for(const dx of [-1.23,1.23]) {
      const end=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8),wood);
      end.position.set(x+dx,2.02,z-.28);church.add(end);
    }
  }
  // Altar linen, carved altar front, small brass details and a more legible cross.
  const linen = new THREE.MeshStandardMaterial({color:0xc9c4b8,roughness:1});
  addBox(2.95,.055,1.18,0,1.52,-20.4,linen);
  for(let x=-1.05;x<=1.05;x+=.35) addBox(.018,.72,.025,x,.82,-19.83,moulding);
  addBox(.055,2.25,.055,0,2.7,-21.65,brass);
  addBox(1.18,.065,.055,0,2.96,-21.65,brass);
  // A subdued shaft of daylight from the east window and suspended dust motes.
  const windowLight = new THREE.SpotLight(0xffe8c6, 105, 28, Math.PI/7, .65, 1.4);
  windowLight.position.set(-5.3,5.6,-7);
  windowLight.target.position.set(1.5,.4,-13);
  church.add(windowLight,windowLight.target);
  const dustMat = new THREE.MeshBasicMaterial({color:0xd9d1bd,transparent:true,opacity:.22});
  let dustState=0x5a17;
  const rand=()=>{dustState=(dustState*1664525+1013904223)>>>0;return dustState/4294967296;};
  for(let i=0;i<180;i++){
    const mote=new THREE.Mesh(new THREE.SphereGeometry(.012+rand()*.018,6,5),dustMat);
    mote.position.set((rand()-.5)*8,.4+rand()*5,-19+rand()*24);church.add(mote);
  }
  // Monumental sanctuary arch: layered pointed profiles, clustered shafts and
  // carved imposts, following the reference model's heavier Gothic silhouette.
  const sanctuaryStone = new THREE.MeshStandardMaterial({color:0x625a54,map:stoneMap,roughness:.96,normalMap:stoneMap.userData.normalMap,normalScale:new THREE.Vector2(.7,.7)});
  const sanctuaryTrim = new THREE.MeshStandardMaterial({color:0x3c3532,map:stoneMap,roughness:.88});
  const archCurve = (halfWidth, springY, crownY, z, radius, material) => {
    const points=[];
    for(let i=0;i<=32;i++){
      const t=i/32, x=-halfWidth+2*halfWidth*t;
      const y=springY+(crownY-springY)*(1-Math.abs(2*t-1));
      points.push(new THREE.Vector3(x,y,z));
    }
    const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,radius,12,false),material);
    mesh.castShadow=true;mesh.receiveShadow=true;church.add(mesh);
  };
  for(const [w,r,z,mat] of [[3.25,.2,-21.95,sanctuaryStone],[3.02,.105,-21.72,sanctuaryTrim],[2.78,.065,-21.5,archStone]]){
    archCurve(w,2.1,6.35,z,r,mat);
  }
  // Paired clustered shafts make the arch read as built masonry, not a tube.
  for(const x of [-3.22,-2.92,2.92,3.22]){
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.115,.16,4.2,12),sanctuaryStone);
    shaft.position.set(x,4.15,-21.75);shaft.castShadow=true;church.add(shaft);
    for(const y of [2.12,6.18]){
      const collar=new THREE.Mesh(new THREE.CylinderGeometry(.23,.2,.2,12),sanctuaryTrim);
      collar.position.set(x,y,-21.75);church.add(collar);
    }
    const base=new THREE.Mesh(new THREE.BoxGeometry(.52,.22,.52),sanctuaryStone);
    base.position.set(x,2.12,-21.75);church.add(base);
  }
  // Small carved quatrefoil bosses at the spring points of the sanctuary arch.
  for(const x of [-3.18,3.18]){
    const boss=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),sanctuaryTrim);
    boss.scale.set(1,.72,.48);boss.position.set(x,6.12,-21.98);church.add(boss);
    for(let k=0;k<4;k++){
      const bead=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),brass);
      const a=k*Math.PI/2;bead.position.set(x+Math.cos(a)*.17,6.12+Math.sin(a)*.17,-22.08);church.add(bead);
    }
  }
  // Timber entrance doors: recessed double leaves, framed panels, iron straps,
  // and a pointed stone surround at the rear of the nave.
  const doorWood=new THREE.MeshStandardMaterial({color:0x38251c,map:woodMap,roughness:.86,normalMap:woodMap.userData.normalMap,normalScale:new THREE.Vector2(.35,1)});
  const iron=new THREE.MeshStandardMaterial({color:0x292827,metalness:.72,roughness:.52});
  addBox(4.2,5.25,.28,0,2.62,6.35,sanctuaryStone);
  addBox(3.55,4.72,.13,0,2.62,6.16,doorWood);
  for(const side of [-1,1]){
    addBox(1.7,4.48,.055,side*.88,2.62,6.055,doorWood);
    for(const y of [1.35,2.55,3.75]){
      const panel=new THREE.Mesh(new THREE.BoxGeometry(1.28,.82,.07),sanctuaryTrim);
      panel.position.set(side*.88,y,6.015);church.add(panel);
      const inset=new THREE.Mesh(new THREE.BoxGeometry(1.12,.66,.08),doorWood);
      inset.position.set(side*.88,y,5.97);church.add(inset);
    }
    for(const y of [.8,4.4]){
      const strap=new THREE.Mesh(new THREE.BoxGeometry(1.48,.075,.045),iron);
      strap.position.set(side*.88,y,5.91);church.add(strap);
    }
    const handle=new THREE.Mesh(new THREE.TorusGeometry(.105,.025,8,16),brass);
    handle.position.set(side*.2,2.62,5.88);church.add(handle);
  }
  church.traverse(o=>{ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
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
  if (church) {
    revealChapterOne();
    return;
  }
  showModelLoading();
  window.requestAnimationFrame(() => window.setTimeout(() => {
    try {
      buildChurch();
      updateModelLoading(100, language === "ko" ? "장면 준비 완료" : "Scene ready");
      window.setTimeout(() => {
        hideModelLoading();
        revealChapterOne();
      }, 260);
    } catch (error) {
      console.error("Church model loading failed:", error);
      updateModelLoading(0, language === "ko" ? "모델을 불러오지 못했습니다" : "Could not load the scene");
    }
  }, 80));
}

function showModelLoading() {
  const panel=document.querySelector("#model-loading");
  panel.hidden=false;
  updateModelLoading(12,language==="ko"?"건축 구조 준비 중":"Preparing architecture");
  window.setTimeout(()=>updateModelLoading(38,language==="ko"?"스테인드글라스 구성 중":"Building stained glass"),120);
  window.setTimeout(()=>updateModelLoading(68,language==="ko"?"목재와 장식 불러오는 중":"Loading timber and details"),260);
}
function updateModelLoading(value,label) {
  const bar=document.querySelector("#loading-progress");
  const caption=document.querySelector("#loading-caption");
  if(bar) bar.style.width=value+"%";
  if(caption) caption.textContent=label;
}
function hideModelLoading() {
  document.querySelector("#model-loading").hidden=true;
}
function revealChapterOne() {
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

// Shared 3D stage: the title uses the prism; Chapter One reveals the empty Gothic nave.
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
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.physicallyCorrectLights = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
pmrem.dispose();


scene.add(new THREE.AmbientLight(0xb9c6e8, 0.28));

const keyLight = new THREE.DirectionalLight(0xf4f5ff, 3.2);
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
