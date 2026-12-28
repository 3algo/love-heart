
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const music = document.getElementById("backgroundMusic");
const hint = document.getElementById("hint");

let width, height;
let particles = [];
let isText = false;
let currentPhrase = 0;
let musicStarted = false;

const phrases = [
  "Я ТЕБЯ ЛЮБЛЮ",
  "I LOVE YOU",
  "JE T'AIME",
  "TE AMO",
  "ICH LIEBE DICH",
  "TI AMO",
  "愛してる"
];

const PARTICLE_COUNT = 1100;

// Запуск музыки
function startMusic() {
  if (musicStarted) return;

  music.volume = 0.5;

  const playPromise = music.play();

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        musicStarted = true;
      })
      .catch((error) => {
        console.log("Автозапуск музыки заблокирован:", error);
      });
  }
}

// Пробуем включить музыку сразу при открытии сайта
startMusic();

// Изменение размеров холста
function resize() {
  width = window.innerWidth;
  height = window.innerHeight;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createParticles();
}

// Получение точек для сердца или текста
function getPoints(type, phrase = "") {
  const temp = document.createElement("canvas");
  temp.width = width;
  temp.height = height;

  const c = temp.getContext("2d");
  c.fillStyle = "white";

  if (type === "heart") {
    const s = Math.min(width, height) * 0.013;

    c.save();
    c.translate(width / 2, height / 2 - s * 1.5);
    c.scale(s, s);

    c.beginPath();
    c.moveTo(0, 4);
    c.bezierCurveTo(-12, -6, -12, -16, 0, -12);
    c.bezierCurveTo(12, -16, 12, -6, 0, 4);
    c.fill();
    c.restore();
  } else {
    let fontSize = Math.min(width * 0.12, height * 0.13, 72);

    c.textAlign = "center";
    c.textBaseline = "middle";

    do {
      c.font = `bold ${fontSize}px Arial`;

      if (c.measureText(phrase).width < width * 0.85) break;

      fontSize -= 2;
    } while (fontSize > 12);

    c.font = `bold ${fontSize}px Arial`;
    c.fillText(phrase, width / 2, height / 2);
  }

  const image = c.getImageData(0, 0, width, height);
  const points = [];

  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      const index = (y * width + x) * 4;

      if (image.data[index + 3] > 100) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

// Создание частиц
function createParticles() {
  if (!width || !height) return;

  const points = getPoints("heart");

  particles = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const target = points[Math.floor(Math.random() * points.length)];

    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      tx: target.x,
      ty: target.y,
      vx: 0,
      vy: 0,
      size: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.6 + 0.4,
      phase: Math.random() * Math.PI * 2
    });
  }
}

// Перестроение частиц
function changeShape(type, phrase = "") {
  const points = getPoints(type, phrase);

  if (!points.length) return;

  particles.forEach((p, i) => {
    const target = points[i % points.length];

    p.tx = target.x + (Math.random() - 0.5) * 2;
    p.ty = target.y + (Math.random() - 0.5) * 2;

    p.vx = (Math.random() - 0.5) * 12;
    p.vy = (Math.random() - 0.5) * 12;
  });
}

// Переключение сердца и текста
function toggleShape() {
  if (!isText) {
    isText = true;

    const phrase = phrases[currentPhrase];

    changeShape("text", phrase);

    currentPhrase = (currentPhrase + 1) % phrases.length;

    hint.textContent = "НАЖМИ НА ТЕКСТ, ЧТОБЫ ВЕРНУТЬ СЕРДЦЕ";
  } else {
    isText = false;

    changeShape("heart");

    hint.textContent = "НАЖМИ НА СЕРДЦЕ";
  }
}

// Одно событие для телефона и компьютера
canvas.addEventListener("pointerdown", () => {
  startMusic();
  toggleShape();
});

// Анимация частиц
function animate(time) {
  ctx.clearRect(0, 0, width, height);

  particles.forEach((p) => {
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;

    p.vx += dx * 0.035;
    p.vy += dy * 0.035;

    p.vx *= 0.84;
    p.vy *= 0.84;

    p.x += p.vx;
    p.y += p.vy;

    const glow = 0.65 + Math.sin(time * 0.002 + p.phase) * 0.35;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(75, 195, 255, ${p.alpha * glow})`;

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#00aaff";

    ctx.fill();
  });

  ctx.shadowBlur = 0;

  requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);

resize();
requestAnimationFrame(animate);
