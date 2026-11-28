// Gobble Run — Escape to the Woods. Tilly the turkey bolts from the
// farmhouse on Thanksgiving morning. Outrun Farmer Bram across the
// farmyard and the kitchen yard to the freedom gate in the back woods:
// jump fences, duck the thrown carving knives, never touch a hot oven,
// grab corn for score, and hide in hay bales (hold H) to break his chase.
import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createInput } from './input.js';
import { createSoundBank } from './audio.js';
import { createWorld, attachRandom, updateWorld } from './world.js';
import { drawScene, drawTurkey } from './render.js';
import { parseShotRequest, buildShotWorld, shotScreenKind } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const input = createInput(canvas);
const sounds = createSoundBank();

let screen = 'title'; // title | play | paused | caught | escaped
let world = attachRandom(createWorld(20261126), 20261126);
let paused = false;
let lastTime = performance.now();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
  canvas.style.marginLeft = `${Math.floor((window.innerWidth - VIEW_WIDTH * scale) / 2)}px`;
  canvas.style.marginTop = `${Math.floor((window.innerHeight - VIEW_HEIGHT * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function startRun() {
  const seed = (Math.random() * 0xffffffff) >>> 0;
  world = attachRandom(createWorld(seed), seed);
  screen = 'play';
  paused = false;
  sounds.unlock();
  announce('Tilly is running! Reach the freedom gate at 2000 metres.');
}

function announce(text) {
  if (status) status.textContent = text;
}

function handleEvents(events) {
  for (const event of events) {
    if (event === 'jump') sounds.gobble();
    else if (event === 'corn') sounds.corn();
    else if (event === 'hurt') sounds.squawk();
    else if (event === 'nearMiss') sounds.nearMiss();
    else if (event === 'caught') { sounds.caught(); screen = 'caught'; announce('Caught! Farmer Bram got Tilly.'); }
    else if (event === 'escaped') { sounds.escaped(); screen = 'escaped'; announce('Escaped! Tilly reached the freedom woods.'); }
  }
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(33, 18, 4, 0.86)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#faa307';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function centered(text, y, font, color = '#fefae0') {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_WIDTH / 2, y);
}

function drawTitleScreen() {
  drawScene(ctx, world, 'title');
  panel(180, 62, 600, 330);
  centered('GOBBLE RUN', 138, 'bold 58px Georgia, serif', '#faa307');
  centered('Escape to the Woods', 178, 'italic 26px Georgia, serif');
  // A proud Tilly portrait inside the title panel.
  const portrait = { ...world, turkey: { ...world.turkey, x: VIEW_WIDTH / 2, y: 268 }, time: world.time };
  drawTurkey(ctx, portrait);
  centered('Farmer Bram wants Tilly for Thanksgiving dinner —', 306, '19px Georgia, serif');
  centered('run 2000m to the FREEDOM GATE before he catches her!', 332, '19px Georgia, serif');
  centered('Click or press Enter to run', 372, 'bold 21px Georgia, serif', '#ffd60a');
}

function drawControlsFooter() {
  ctx.fillStyle = 'rgba(33,18,4,0.8)';
  ctx.beginPath();
  ctx.roundRect(90, 486, 780, 38, 10);
  ctx.fill();
  centered('← → run · ↑ / Space jump · ↓ duck · H hide in hay · P pause · dodge the OVEN and CARVING KNIVES', 511, '15px Georgia, serif');
}

function drawEndScreen(kind) {
  drawScene(ctx, world, 'play');
  panel(205, 108, 550, 300);
  if (kind === 'escaped') {
    centered('TILLY ESCAPED!', 178, 'bold 46px Georgia, serif', '#95d5b2');
    centered('She vanished into the Freedom Woods,', 226, '21px Georgia, serif');
    centered('safe from the Thanksgiving table forever.', 254, '21px Georgia, serif');
  } else {
    centered('CAUGHT!', 178, 'bold 52px Georgia, serif', '#ff6b6b');
    centered('Farmer Bram finally cornered Tilly...', 226, '21px Georgia, serif');
    centered('but there is always another Thanksgiving morning.', 254, '21px Georgia, serif');
  }
  centered(`Final score ${world.score} · Distance ${Math.floor(world.distance)}m`, 302, 'bold 22px Georgia, serif', '#ffd60a');
  centered('Click or press Enter to run again', 356, 'bold 21px Georgia, serif');
}

function drawPausedOverlay() {
  ctx.fillStyle = 'rgba(20, 10, 2, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  centered('PAUSED', 268, 'bold 48px Georgia, serif', '#ffd60a');
  centered('Press P to keep running', 308, '20px Georgia, serif');
}

function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000 || 0.016);
  lastTime = now;

  const shot = parseShotRequest(window.location);
  if (shot) {
    world = buildShotWorld(shot.shot, shot.seed);
    const kind = shotScreenKind(shot.shot);
    if (kind === 'title') drawTitleScreen();
    else if (kind === 'play') { drawScene(ctx, world, 'play'); drawControlsFooter(); }
    else drawEndScreen(kind);
    drawControlsFooterIfTitle(kind);
    return;
  }

  if (screen === 'title') {
    world.time += dt;
    if (input.takeAction()) startRun();
    drawTitleScreen();
    drawControlsFooter();
  } else if (screen === 'play') {
    if (input.pausePressed && !frame._pauseLatch) {
      paused = !paused;
      frame._pauseLatch = true;
    }
    if (!input.pausePressed) frame._pauseLatch = false;
    if (!paused) {
      const events = [];
      updateWorld(world, input, dt, events);
      handleEvents(events);
    }
    drawScene(ctx, world, 'play');
    drawControlsFooter();
    if (paused) drawPausedOverlay();
  } else {
    world.time += dt;
    if (input.takeAction()) startRun();
    drawEndScreen(screen);
    drawControlsFooter();
  }
  requestAnimationFrame(frame);
}

function drawControlsFooterIfTitle(kind) {
  // Screenshot scenes for the end screens already draw the footer in the
  // main flow; only the title scene needs it added here.
  if (kind === 'title') drawControlsFooter();
}

requestAnimationFrame(frame);
