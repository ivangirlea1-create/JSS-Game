// =====================
// 🎮 CANVAS
// =====================
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

// =====================
// 🖼️ UI ELEMENTS (NEW)
// =====================
const pauseMenu = document.getElementById("pauseMenu");
const settingsMenu = document.getElementById("settingsMenu");
const resumeBtn = document.getElementById("resumeBtn");
const settingsBtn = document.getElementById("settingsBtn");
const backBtn = document.getElementById("backBtn");
const musicSlider = document.getElementById("musicVolume");
const sfxSlider = document.getElementById("sfxVolume");

// =====================
// ⚙️ STATE
// =====================
let isPaused = false;
let level = 1;

// =====================
// 🔫 PLAYER AMMO
// =====================
let maxAmmo = 6;
let ammo = 6;
let isReloading = false;
let reloadTime = 2000;

// =====================
// 🖼️ IMAGES
// =====================
const playerImg = new Image();
playerImg.src = "https://i.postimg.cc/VN5GY7mh/1e484570-68e4-4776-b2a1-903527c0ece4-removebg-preview.png";

const enemyImg = new Image();
enemyImg.src = "https://i.postimg.cc/MKDd1kGL/ab71e376-9f1e-48ef-9fac-6d275e4f1649-removebg-preview.png";

const bossImg = new Image();
bossImg.src = "https://i.postimg.cc/ncwvGnvn/97b0f6a9-f9f7-46c7-aacc-4742f79f6982-removebg-preview.png";

// =====================
// 🔊 SOUND
// =====================
const bgMusic = new Audio("https://proud-harlequin-62ojnfejmc.edgeone.app/Steel%20Rattle.mp3");
bgMusic.loop = true;
bgMusic.volume = 0.5;

const shootSound = new Audio("https://devoted-coral-4n8crfnrsi.edgeone.app/Sound_Creator_DEFAULT_MusicGPT.mp3");
const jumpSound = new Audio("https://raspy-harlequin-qwts6rdymj.edgeone.app/20260416.mp3");
const hitSound = new Audio("https://warm-crimson-t6ndijguwj.edgeone.app/audiomass-output.mp3");
const damageSound = new Audio("https://warm-crimson-t6ndijguwj.edgeone.app/audiomass-output.mp3");
const winSound = new Audio("https://witty-chocolate-owra2hqk4x.edgeone.app/Sound_Creator_DEFAULT_MusicGPT%20(5).mp3");
const loseSound = new Audio("https://witty-chocolate-owra2hqk4x.edgeone.app/Sound_Creator_DEFAULT_MusicGPT%20(5).mp3");

// Список всех звуковых эффектов для удобного управления громкостью
const sfxSounds = [shootSound, jumpSound, hitSound, damageSound, winSound, loseSound];

window.addEventListener("click", () => bgMusic.play(), { once: true });

// =====================
// 🎮 PLAYER
// =====================
const player = {
  x: 100,
  y: 200,
  w: 40,
  h: 40,
  dy: 0,
  speed: 5,
  gravity: 0.5,
  jump: -10,
  jumps: 0,
  maxJumps: 2,
  hp: 10,
  canJump: true
};

let platforms = [];
let enemies = [];
let bullets = [];
let enemyBullets = [];
let boss;

// =====================
// INPUT
// =====================
const keys = {};

window.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if (e.code === "Escape") {
      togglePause();
  }

  if (e.code === "Space" && player.canJump && !isPaused) {
    if (player.jumps < player.maxJumps) {
      player.dy = player.jump;
      player.jumps++;
      player.canJump = false;

      jumpSound.currentTime = 0;
      jumpSound.play();
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
  if (e.code === "Space") player.canJump = true;
});

// =====================
// 🖱️ UI LISTENERS (NEW)
// =====================
resumeBtn.addEventListener("click", () => togglePause());

settingsBtn.addEventListener("click", () => {
    pauseMenu.classList.remove("active");
    settingsMenu.classList.add("active");
});

backBtn.addEventListener("click", () => {
    settingsMenu.classList.remove("active");
    pauseMenu.classList.add("active");
});

// Изменение громкости музыки
musicSlider.addEventListener("input", (e) => {
    bgMusic.volume = e.target.value;
});

// Изменение громкости эффектов
sfxSlider.addEventListener("input", (e) => {
    const vol = e.target.value;
    sfxSounds.forEach(sound => sound.volume = vol);
});

// =====================
// 🔫 PLAYER SHOOT + RELOAD
// =====================
canvas.addEventListener("mousedown", () => {
  if (isPaused) return;

  if (ammo <= 0 || isReloading) {
    reloadPlayer();
    return;
  }

  bullets.push({
    x: player.x + player.w,
    y: player.y + player.h / 2,
    w: 10,
    h: 5,
    speed: 8
  });

  ammo--;

  shootSound.currentTime = 0;
  shootSound.play();

  if (ammo <= 0) reloadPlayer();
});

function reloadPlayer() {
  if (isReloading) return;
  isReloading = true;
  setTimeout(() => {
    ammo = maxAmmo;
    isReloading = false;
  }, reloadTime);
}

// =====================
// 🌍 LEVEL GENERATION
// =====================
function generateLevel() {
  player.x = 100;
  player.y = 200;
  player.dy = 0;
  player.jumps = 0;
  player.hp = 10;

  bullets = [];
  enemyBullets = [];

  platforms = [{ x: 0, y: 350, w: 800, h: 50 }];

  for (let i = 0; i < level + 2; i++) {
    platforms.push({
      x: Math.random() * 700,
      y: 120 + Math.random() * 180,
      w: 100,
      h: 10
    });
  }

  enemies = [];
  for (let i = 0; i < level + 1; i++) {
    enemies.push({
      x: 200 + Math.random() * 500,
      y: 300,
      w: 30,
      h: 30,
      dx: 0,
      dy: 0,
      speed: 1.5,
      gravity: 0.5,
      jumpPower: -9,
      ammo: 3,
      maxAmmo: 3,
      reloading: false,
      shootCooldown: 0
    });
  }

  boss = {
    x: 650,
    y: 280,
    w: 60,
    h: 60,
    hp: 20 + level * 5
  };
}

function collide(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

// =====================
// UPDATE
// =====================
function update() {
  if (isPaused) return;

  if (keys["KeyA"]) player.x -= player.speed;
  if (keys["KeyD"]) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

  player.dy += player.gravity;
  player.y += player.dy;

  if (player.y > canvas.height) {
    player.hp--;
    player.y = 200;
    damageSound.play();
  }

  platforms.forEach(p => {
    if (
      player.x < p.x + p.w &&
      player.x + player.w > p.x &&
      player.y + player.h > p.y &&
      player.y + player.h < p.y + p.h + player.dy
    ) {
      player.y = p.y - player.h;
      player.dy = 0;
      player.jumps = 0;
    }
  });

  enemies.forEach(e => {
    e.dx = player.x < e.x ? -1 : 1;
    e.x += e.dx * e.speed;
    e.dy += e.gravity;
    e.y += e.dy;

    let onGround = false;
    platforms.forEach(p => {
      if (
        e.x < p.x + p.w &&
        e.x + e.w > p.x &&
        e.y + e.h > p.y &&
        e.y + e.h < p.y + p.h + e.dy
      ) {
        e.y = p.y - e.h;
        e.dy = 0;
        onGround = true;
      }
    });

    if (player.y < e.y - 40 && onGround) e.dy = e.jumpPower;

    let dist = Math.abs(player.x - e.x);
    e.shootCooldown--;

    if (!e.reloading && dist < 300 && e.shootCooldown <= 0) {
      enemyBullets.push({
        x: e.x,
        y: e.y + e.h / 2,
        w: 8,
        h: 4,
        speed: player.x > e.x ? 6 : -6
      });
      e.ammo--;
      e.shootCooldown = 60;
      if (e.ammo <= 0) {
        e.reloading = true;
        setTimeout(() => { e.ammo = e.maxAmmo; e.reloading = false; }, 1500);
      }
    }
    if (collide(player, e)) player.hp -= 0.05;
  });

  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.speed;
    if (collide(b, boss)) { boss.hp -= 2; hitSound.play(); bullets.splice(i, 1); }
    if (b.x > canvas.width) bullets.splice(i, 1);
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    let b = enemyBullets[i];
    b.x += b.speed;
    if (collide(b, player)) { player.hp -= 1; damageSound.play(); enemyBullets.splice(i, 1); }
    if (b.x < 0 || b.x > canvas.width) enemyBullets.splice(i, 1);
  }

  if (player.hp <= 0) { loseSound.play(); level = 1; generateLevel(); }
  if (boss.hp <= 0) { winSound.play(); level++; generateLevel(); }
}

// =====================
// DRAW
// =====================
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#654321";
  platforms.forEach(p => ctx.fillRect(p.x, p.y, p.w, p.h));
  ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
  enemies.forEach(e => ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h));
  ctx.drawImage(bossImg, boss.x, boss.y, boss.w, boss.h);
  ctx.fillStyle = "yellow";
  bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
  ctx.fillStyle = "orange";
  enemyBullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));
  ctx.fillStyle = "white";
  ctx.font = "16px Arial";
  ctx.fillText("HP: " + Math.ceil(player.hp), 10, 20);
  ctx.fillText("Level: " + level, 10, 40);
  ctx.fillText("Ammo: " + ammo + "/" + maxAmmo, 10, 60);
}

// =====================
// LOOP & TOGGLE
// =====================
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

function togglePause() {
  isPaused = !isPaused;
  
  if (isPaused) {
      pauseMenu.classList.add("active");
  } else {
      // Скрываем все окна при снятии с паузы
      pauseMenu.classList.remove("active");
      settingsMenu.classList.remove("active");
  }
}

generateLevel();
loop();

