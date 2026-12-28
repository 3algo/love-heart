const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const music = document.getElementById("backgroundMusic");
const hint = document.getElementById("hint");
const messageBox = document.getElementById("message");
const messageText = document.getElementById("messageText");

let width = 0;
let height = 0;
let dpr = 1;
let heartParticles = [];
let floatParticles = [];
let stars = [];
let stage = 0;
let musicStarted = false;
let musicAttempting = false;
let lastCombination = null;
let typingTimer = null;

const HEART_COUNT = 2200;
const FLOAT_COUNT = 140;
const STAR_COUNT = 190;

const blueShades = [
  "#3b82f6",
  "#93c5fd",
  "#bfdbfe",
  "#60a5fa",
  "#2563eb",
  "#1d4ed8",
  "#38bdf8"
];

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

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function chooseMessages() {
  let chosen;
  let key = "loveHeartLastCombination";
  let previous = null;

  try {
    previous = localStorage.getItem(key);
  } catch (error) {}

  let tries = 0;
  do {
    chosen = [
      randomItem(tenderMessages),
      randomItem(confessions),
      randomItem(endings)
    ];
    tries++;
  } while (JSON.stringify(chosen) === previous && tries < 30);

  try {
    localStorage.setItem(key, JSON.stringify(chosen));
  } catch (error) {}

  return chosen;
}

const selectedMessages = chooseMessages();

function startMusic() {
  if (!music || musicStarted || musicAttempting) return;

  musicAttempting = true;
  music.volume = 0.5;

  const playPromise = music.play();

  if (playPromise && typeof playPromise.then === "function") {
    playPromise.then(() => {
      musicStarted = true;
      musicAttempting = false;
    }).catch(() => {
      musicAttempting = false;
    });
  } else {
    musicAttempting = false;
  }
}

startMusic();

function heartInside(x, y) {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

function createHeartParticles() {
  heartParticles = [];

  const scale = Math.min(width * 0.205, height * 0.205, 155);
  const centerX = width / 2;
  const centerY = height * 0.43;

  for (let i = 0; i < HEART_COUNT; i++) {
    let x, y;
    let attempts = 0;

    do {
      x = Math.random() * 2.3 - 1.15;
      y = Math.random() * 2.25 - 0.9;
      attempts++;
    } while (!heartInside(x, y) && attempts < 100);

    const depth = (Math.random() - 0.5) * 0.9;
    const p = {
      x: centerX + x * scale,
      y: centerY - y * scale,
      z: depth,
      tx: centerX + x * scale,
      ty: centerY - y * scale,
      tz: depth,
      vx: 0,
      vy: 0,
      vz: 0,
      baseX: x,
      baseY: y,
      size: Math.random() * 1.45 + 0.45,
      alpha: Math.random() * 0.55 + 0.4,
      color: blueShades[Math.floor(Math.random() * blueShades.length)],
      phase: Math.random() * Math.PI * 2,
      drift: Math.random() * 0.8 + 0.2
    };

    heartParticles.push(p);
  }
}

function createBackground() {
  stars = [];
  floatParticles = [];

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.35 + 0.2,
      alpha: Math.random() * 0.55 + 0.12,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.0015 + 0.0004
    });
  }

  for (let i = 0; i < FLOAT_COUNT; i++) {
    floatParticles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      size: Math.random() * 1.8 + 0.45,
      alpha: Math.random() * 0.45 + 0.12,
      phase: Math.random() * Math.PI * 2,
      color: blueShades[Math.floor(Math.random() * blueShades.length)]
    });
  }
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  if (!width || !height) return;

  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createBackground();
  createHeartParticles();
}

function drawBackground(time) {
  const bg = ctx.createRadialGradient(
    width * 0.5, height * 0.42, 10,
    width * 0.5, height * 0.5, Math.max(width, height) * 0.8
  );
  // Почти чёрный фон, без синей заливки. Синими остаются только звёзды.
  bg.addColorStop(0, "#05070d");
  bg.addColorStop(0.58, "#020309");
  bg.addColorStop(1, "#000105");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  for (const s of stars) {
    const twinkle = 0.45 + (Math.sin(time * s.speed + s.phase) + 1) * 0.275;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(75,160,255,${s.alpha * twinkle})`;
    ctx.fill();
  }

  for (const p of floatParticles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < -3) p.x = width + 3;
    if (p.x > width + 3) p.x = -3;
    if (p.y < -3) p.y = height + 3;
    if (p.y > height + 3) p.y = -3;

    const twinkle = 0.55 + Math.sin(time * 0.0015 + p.phase) * 0.45;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha * twinkle;
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#258bff";
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function drawPlatform(time) {
  if (stage !== 0) return;

  const cx = width / 2;
  const cy = height * 0.77;
  const rx = Math.min(width * 0.25, 185);
  const ry = Math.max(7, Math.min(height * 0.018, 13));
  const pulse = 1 + Math.sin(time * 0.002) * 0.045;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);

  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 1.25);
  glow.addColorStop(0, "rgba(90,220,255,0.95)");
  glow.addColorStop(0.25, "rgba(0,160,255,0.58)");
  glow.addColorStop(0.65, "rgba(0,90,255,0.16)");
  glow.addColorStop(1, "rgba(0,70,255,0)");

  ctx.fillStyle = glow;
  ctx.shadowBlur = 35;
  ctx.shadowColor = "#078cff";
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 1.2, ry * 3.1, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 18;
  ctx.strokeStyle = "rgba(90,220,255,0.95)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  ctx.shadowBlur = 0;
}

function burstHeart() {
  const cx = width / 2;
  const cy = height * 0.43;

  for (const p of heartParticles) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const length = Math.sqrt(dx * dx + dy * dy) || 1;
    const force = 2.5 + Math.random() * 5.5;

    p.vx += (dx / length) * force + (Math.random() - 0.5) * 3;
    p.vy += (dy / length) * force + (Math.random() - 0.5) * 3;
    p.vz += (Math.random() - 0.5) * 3;
  }
}

function gatherHeart() {
  const scale = Math.min(width * 0.205, height * 0.205, 155);
  const centerX = width / 2;
  const centerY = height * 0.43;

  for (const p of heartParticles) {
    p.tx = centerX + p.baseX * scale;
    p.ty = centerY - p.baseY * scale;
    p.tz = p.z;
    p.vx += (Math.random() - 0.5) * 2;
    p.vy += (Math.random() - 0.5) * 2;
  }
}

function showMessage(text) {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }

  const characters = Array.from(text);
  let index = 0;
  messageText.textContent = "";
  messageBox.classList.add("visible");

  // Печатаем постепенно, как будто сообщение набирают вручную.
  typingTimer = setInterval(() => {
    messageText.textContent += characters[index];
    index++;

    if (index >= characters.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 22);
}

function hideMessage() {
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
  messageBox.classList.remove("visible");
}

function nextStage() {
  startMusic();

  if (stage === 0) {
    stage = 1;
    burstHeart();
    hint.textContent = "НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ";
    setTimeout(() => showMessage(selectedMessages[0]), 350);
  } else if (stage === 1) {
    hideMessage();
    stage = 2;
    burstHeart();
    setTimeout(() => showMessage(selectedMessages[1]), 350);
  } else if (stage === 2) {
    hideMessage();
    stage = 3;
    burstHeart();
    setTimeout(() => showMessage(selectedMessages[2]), 350);
    hint.textContent = "НАЖМИ, ЧТОБЫ ВЕРНУТЬ СЕРДЦЕ";
  } else {
    hideMessage();
    stage = 0;
    gatherHeart();
    hint.textContent = "НАЖМИ НА СЕРДЦЕ";
  }
}

canvas.addEventListener("pointerdown", event => {
  event.preventDefault();
  nextStage();
});

function drawHeart(time) {
  const pulse = 1 + Math.sin(time * 0.0022) * 0.018;
  const centerX = width / 2;
  const centerY = height * 0.43;
  const scale = Math.min(width * 0.205, height * 0.205, 155);

  // Небольшой плавный поворот сердца вокруг центра, поверх пульсации.
  const rotation = stage === 0 ? Math.sin(time * 0.00048) * 0.105 : 0;
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);

  for (const p of heartParticles) {
    if (stage === 0) {
      const wave = Math.sin(time * 0.0017 + p.phase) * 0.55;
      p.tx = centerX + p.baseX * scale * pulse + wave * p.drift;
      p.ty = centerY - p.baseY * scale * pulse + Math.cos(time * 0.0014 + p.phase) * p.drift;
    }

    if (stage === 0) {
      p.vx += (p.tx - p.x) * 0.012;
      p.vy += (p.ty - p.y) * 0.012;
      p.vx *= 0.91;
      p.vy *= 0.91;
      p.x += p.vx;
      p.y += p.vy;
    } else {
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
    }

    const twinkle = 0.55 + (Math.sin(time * 0.003 + p.phase) + 1) * 0.225;
    const alpha = stage === 0 ? p.alpha * twinkle : p.alpha * twinkle * 0.13;

    // Поворачиваем только видимые координаты частиц, не меняя их физику.
    const dx = p.x - centerX;
    const dy = p.y - centerY;
    const drawX = stage === 0 ? centerX + dx * cosR - dy * sinR : p.x;
    const drawY = stage === 0 ? centerY + dx * sinR + dy * cosR : p.y;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 5 + p.size * 3;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(drawX, drawY, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function animate(time) {
  ctx.clearRect(0, 0, width, height);
  drawBackground(time);
  drawPlatform(time);
  drawHeart(time);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(animate);
