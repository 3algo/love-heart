
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const music = document.getElementById("backgroundMusic");
const hint = document.getElementById("hint");

let width = 0;
let height = 0;
let particles = [];
let stars = [];
let dust = [];

let stage = 0;
let musicStarted = false;
let musicAttempting = false;

const PARTICLE_COUNT = 1100;
const STAR_COUNT = 180;
const DUST_COUNT = 140;

const tenderMessages = [
  "Знаешь, в этом мире есть много прекрасных вещей, но среди них особенно выделяется одна - возможность быть рядом с тобой, слышать твой голос и делить с тобой даже самые обычные моменты, моё солнышко",

  "Мне хочется, чтобы в твоей жизни было как можно больше поводов улыбаться, чтобы каждый день приносил что-нибудь хорошее, а рядом всегда было тепло, которого ты заслуживаешь, моя зайка",

  "Иногда для счастья не нужно ничего особенного. Достаточно твоего сообщения, твоего голоса или нескольких минут, проведённых вместе. И почему-то именно такие моменты становятся самыми дорогими, котёнок",

  "Мне нравится представлять наше будущее: уютные вечера, совместные завтраки, маленькие приключения, смешные разговоры и тысячи обычных моментов, которые будут особенными просто потому, что мы вместе",

  "Хочу, чтобы даже в самые непростые дни ты помнила, что ты очень дорога мне. Мне хочется дарить тебе заботу, поддерживать тебя и делать всё возможное, чтобы ты чувствовала себя любимой, моё солнышко",

  "Если бы можно было сохранить какие-то мгновения навсегда, я бы выбрал наши самые тёплые разговоры, твои улыбки, смех и те моменты, когда мы просто наслаждаемся обществом друг друга, котёнок",

  "Пусть этот праздник принесёт тебе много радости, исполнения желаний и приятных неожиданностей. А мне хочется стать одной из тех причин, по которым ты будешь улыбаться не только в новогоднюю ночь, моя зайка"
];

const confessions = [
  "Я очень сильно дорожу тобой, родная. Ты стала для меня человеком, с которым хочется делиться всем: радостями, переживаниями, мыслями и даже самыми незначительными событиями",

  "Я люблю тебя не только за нежность и ласку, но и за твою индивидуальность, твои привычки, характер, улыбку и всё то, что делает тебя именно тобой, моя любимая",

  "Мне хочется не просто говорить тебе о своих чувствах, а показывать их каждый день - вниманием, заботой, поддержкой и маленькими поступками, которые будут напоминать тебе о моей любви",

  "Ты стала частью моих мыслей, моих планов и моего представления о будущем. Мне действительно хочется проходить этот путь вместе с тобой, узнавать тебя ещё больше и создавать нашу общую историю, родная",

  "Я не знаю, сколько прекрасных моментов ждёт нас впереди, но точно знаю одно: мне хочется встречать их именно с тобой. Любить тебя, радоваться вместе и делать друг друга счастливее, любимая"
];

const endings = [
  "Пусть новый год станет ещё одной красивой главой нашей истории. Я очень хочу, чтобы впереди у нас было много счастливых дней, тёплых объятий и поводов говорить друг другу самые нежные слова. С Новым годом, моя хорошая! ❤️",

  "И если в новом году мне предстоит загадать самое важное желание, то я пожелаю нам побольше времени вместе, взаимного счастья и возможности однажды обнять друг друга не через экран. Люблю тебя, моя любимая! 💚",

  "Спасибо тебе за то, что ты появилась в моей жизни и подарила мне столько приятных эмоций. Я хочу беречь то, что между нами есть, и с каждым днём делать нашу историю ещё прекраснее. С Новым годом, солнышко! 💋",

  "А пока часы будут отсчитывать последние секунды уходящего года, знай: где-то есть человек, который думает о тебе, улыбается от мыслей о тебе и очень хочет, чтобы ты была счастлива. Этот человек - я. С Новым годом, любимая! ❤️"
];

// Случайный выбор текстов
function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function chooseMessages() {
  const key = "loveHeartLastCombination";

  let previous = null;

  try {
    previous = localStorage.getItem(key);
  } catch (error) {}

  let selected;
  let combination;

  do {
    selected = [
      randomItem(tenderMessages),
      randomItem(confessions),
      randomItem(endings)
    ];

    combination = JSON.stringify(selected);
  } while (combination === previous);

  try {
    localStorage.setItem(key, combination);
  } catch (error) {}

  return selected;
}

const selectedMessages = chooseMessages();

// Музыка
function startMusic() {
  if (!music || musicStarted || musicAttempting) return;

  musicAttempting = true;
  music.volume = 0.5;

  const promise = music.play();

  if (promise !== undefined) {
    promise.then(() => {
      musicStarted = true;
      musicAttempting = false;
    }).catch(error => {
      musicAttempting = false;
      console.log("Ожидается разрешение браузера на музыку:", error);
    });
  } else {
    musicAttempting = false;
  }
}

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

  createBackground();
  createParticles();
}

// Звёзды и космическая пыль
function createBackground() {
  stars = [];
  dust = [];

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.0015 + 0.0005
    });
  }

  for (let i = 0; i < DUST_COUNT; i++) {
    dust.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.5,
      alpha: Math.random() * 0.35 + 0.1,
      speedX: (Math.random() - 0.5) * 0.18,
      speedY: (Math.random() - 0.5) * 0.18,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawBackground(time) {
  // Мягкий тёмно-синий фон
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    10,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75
  );

  gradient.addColorStop(0, "#071426");
  gradient.addColorStop(0.55, "#030916");
  gradient.addColorStop(1, "#02040a");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Мерцающие звёзды
  stars.forEach(star => {
    const glow =
      0.5 + Math.sin(time * star.speed + star.phase) * 0.5;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(170, 215, 255, ${star.alpha * glow})`;
    ctx.fill();
  });

  // Плавающая космическая пыль
  dust.forEach(p => {
    p.x += p.speedX;
    p.y += p.speedY;

    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;

    const glow =
      0.6 + Math.sin(time * 0.001 + p.phase) * 0.4;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(75, 175, 255, ${p.alpha * glow})`;
    ctx.shadowBlur = 7;
    ctx.shadowColor = "#168cff";
    ctx.fill();
  });

  ctx.shadowBlur = 0;
}

// Получение точек сердца или текста
function getPoints(type, phrase = "") {
  const temp = document.createElement("canvas");

  temp.width = Math.ceil(width);
  temp.height = Math.ceil(height);

  const c = temp.getContext("2d");

  c.fillStyle = "white";

  if (type === "heart") {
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
    // Подбор размера и перенос длинного текста
    let fontSize = Math.min(width * 0.055, height * 0.09, 34);
    let lines = [];

    c.textAlign = "center";
    c.textBaseline = "middle";

    while (fontSize >= 12) {
      c.font = `bold ${fontSize}px Arial`;

      const words = phrase.split(/\s+/);
      lines = [];
      let line = "";

      words.forEach(word => {
        const testLine = line ? line + " " + word : word;

        if (c.measureText(testLine).width > width * 0.86 && line) {
          lines.push(line);
          line = word;
        } else {
          line = testLine;
        }
      });

      if (line) lines.push(line);

      const lineHeight = fontSize * 1.4;
      const totalHeight = lines.length * lineHeight;

      const tooWide = lines.some(
        text => c.measureText(text).width > width * 0.9
      );

      if (!tooWide && totalHeight <= height * 0.58) {
        break;
      }

      fontSize -= 1;
    }

    c.font = `bold ${fontSize}px Arial`;

    const lineHeight = fontSize * 1.4;
    const startY = height / 2 - (lines.length - 1) * lineHeight / 2;

    lines.forEach((line, index) => {
      c.fillText(
        line,
        width / 2,
        startY + index * lineHeight
      );
    });
  }

  // Получение координат частиц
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

// Распределение частиц
function distributePoints(points, count) {
  const result = [];

  if (!points.length) return result;

  for (let i = 0; i < count; i++) {
    const index = Math.floor(i * points.length / count);
    result.push(points[index]);
  }

  return result;
}

// Создание сердца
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

// Переход к новой фигуре
function changeShape(type, phrase = "") {
  const points = getPoints(type, phrase);

  if (!points.length) return;

  const targets = distributePoints(points, particles.length);

  particles.forEach((p, i) => {
    const target = targets[i];

    p.tx = target.x;
    p.ty = target.y;

    // Разлёт частиц перед сборкой новой фигуры
    p.vx = (Math.random() - 0.5) * 11;
    p.vy = (Math.random() - 0.5) * 11;
  });
}

// Переключение этапов
function toggleShape() {
  startMusic();

  if (stage === 0) {
    stage = 1;
    changeShape("text", selectedMessages[0]);
    hint.textContent = "НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ";
  } else if (stage === 1) {
    stage = 2;
    changeShape("text", selectedMessages[1]);
    hint.textContent = "НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ";
  } else if (stage === 2) {
    stage = 3;
    changeShape("text", selectedMessages[2]);
    hint.textContent = "НАЖМИ, ЧТОБЫ ВЕРНУТЬ СЕРДЦЕ";
  } else {
    stage = 0;
    changeShape("heart");
    hint.textContent = "НАЖМИ НА СЕРДЦЕ";
  }
}

// Нажатие мышью или пальцем
canvas.addEventListener("pointerdown", event => {
  event.preventDefault();
  toggleShape();
});

// Основная анимация
function animate(time) {
  ctx.clearRect(0, 0, width, height);

  drawBackground(time);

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

// Изменение размеров экрана
window.addEventListener("resize", resize);

resize();
requestAnimationFrame(animate);
