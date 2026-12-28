
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const music = document.getElementById("backgroundMusic");
const hint = document.getElementById("hint");

let width = 0;
let height = 0;
let particles = [];
let isText = false;
let currentPhrase = 0;
let musicStarted = false;

const PARTICLE_COUNT = 1100;

const phrases = [
  "Я ТЕБЯ ЛЮБЛЮ",
  "I LOVE YOU",
  "JE T'AIME",
  "TE AMO",
  "ICH LIEBE DICH",
  "TI AMO",
  "愛してる"
];

// Музыка
function startMusic() {
  if (musicStarted || !music) return;

  music.volume = 0.5;

  const promise = music.play();

  if (promise !== undefined) {
    promise.then(() => {
      musicStarted = true;
    }).catch(error => {
      console.log("Ожидается разрешение браузера на музыку:", error);
    });
  }
}

// Пробуем запустить музыку при открытии
startMusic();

// Размеры холста
function resize() {
  const rect = canvas.getBoundingClientRect();

  width = rect.width;
  height = rect.height;

  if (!width || !height) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createParticles();
}

// Получение точек фигуры
function getPoints(type, phrase = "") {
  const temp = document.createElement("canvas");

  temp.width = Math.ceil(width);
  temp.height = Math.ceil(height);

  const c = temp.getContext("2d");

  c.fillStyle = "white";

  if (type === "heart") {
    // Размер сердца относительно экрана
    const size = Math.min(width * 0.38, height * 0.38, 190);
    const scale = size / 24;

    c.save();

    c.translate(width / 2, height / 2);
    c.scale(scale, scale);

    c.beginPath();
    c.moveTo(0, 10);
    c.bezierCurveTo(-2, 7, -12, 0, -12, -6);
    c.bezierCurveTo(-12, -15, -2, -17, 0, -9);
    c.bezierCurveTo(2, -17, 12, -15, 12, -6);
    c.bezierCurveTo(12, 0, 2, 7, 0, 10);
    c.fill();

    c.restore();
  } else {
    // Автоматический размер текста
    let fontSize = Math.min(width * 0.10, height * 0.16, 72);

    c.textAlign = "center";
    c.textBaseline = "middle";

    while (fontSize > 12) {
      c.font = `bold ${fontSize}px Arial`;

      const metrics = c.measureText(phrase);
      const textWidth = metrics.width;
      const textHeight =
        (metrics.actualBoundingBoxAscent || fontSize * 0.8) +
        (metrics.actualBoundingBoxDescent || fontSize * 0.2);

      if (
        textWidth <= width * 0.82 &&
        textHeight <= height * 0.3
      ) {
        break;
      }

      fontSize -= 2;
    }

    c.font = `bold ${fontSize}px Arial`;
    c.fillText(phrase, width / 2, height / 2);
  }

  // Получаем координаты всех видимых точек
  const image = c.getImageData(0, 0, temp.width, temp.height);
  const points = [];

  for (let y = 0; y < temp.height; y += 2) {
    for (let x = 0; x < temp.width; x += 2) {
      const index = (y * temp.width + x) * 4;

      if (image.data[index + 3] > 100) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

// Равномерное распределение точек
function distributePoints(points, count) {
  const result = [];

  if (!points.length) return result;

  for (let i = 0; i < count; i++) {
    const index = Math.floor(i * points.length / count);
    result.push(points[index]);
  }

  return result;
}

// Создание частиц
function createParticles() {
  if (!width || !height) return;

  const points = getPoints("heart");

  if (!points.length) return;

  const targets = distributePoints(points, PARTICLE_COUNT);

  particles = targets.map(target => ({
    x: target.x,
    y: target.y,
    tx: target.x,
    ty: target.y,
    vx: 0,
    vy: 0,
    size: Math.random() * 1.8 + 0.5,
    alpha: Math.random() * 0.6 + 0.4,
    phase: Math.random() * Math.PI * 2
  }));
}

// Перестроение фигуры
function changeShape(type, phrase = "") {
  const points = getPoints(type, phrase);

  if (!points.length) return;

  const targets = distributePoints(points, particles.length);

  particles.forEach((p, i) => {
    const target = targets[i];

    p.tx = target.x;
    p.ty = target.y;

    p.vx = (Math.random() - 0.5) * 8;
    p.vy = (Math.random() - 0.5) * 8;
  });
}

// Переключение сердца и текста
function toggleShape() {
  startMusic();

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

// Одно событие для мыши и сенсорного экрана
canvas.addEventListener("pointerdown", event => {
  event.preventDefault();
  toggleShape();
});

// Анимация
function animate(time) {
  ctx.clearRect(0, 0, width, height);

  particles.forEach(p => {
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;

    p.vx += dx * 0.035;
    p.vy += dy * 0.035;

    p.vx *= 0.84;
    p.vy *= 0.84;

    p.x += p.vx;
    p.y += p.vy;

    const glow =
      0.65 + Math.sin(time * 0.002 + p.phase) * 0.35;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle =
      `rgba(75, 195, 255, ${p.alpha * glow})`;

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#00aaff";

    ctx.fill();
  });

  ctx.shadowBlur = 0;

  requestAnimationFrame(animate);
}

// Изменение размеров окна
window.addEventListener("resize", resize);

resize();
requestAnimationFrame(animate);
