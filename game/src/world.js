// Gobble Run world: Tilly the turkey, Farmer Bram who hunts her, and the
// hazards of the escape — red-hot ovens, thrown carving knives, fences to
// jump, hay bales to hide behind, and sweet corn that keeps her running.
import {
  GROUND_Y, GRAVITY, JUMP_VELOCITY, TURKEY_SPEED,
  FREEDOM_DISTANCE, START_LIVES, stageForDistance,
} from './config.js';
import { createRandom, randomBetween } from './random.js';

export function createWorld(seed) {
  const nextRandom = createRandom(seed);
  return {
    turkey: { x: 210, y: GROUND_Y, vy: 0, w: 54, h: 44, ducking: false, hiding: false, invincibleUntil: 0 },
    farmer: { x: 40, y: GROUND_Y, w: 46, h: 78, searching: 0, shout: '' },
    hazards: [],
    corns: [],
    bales: [],
    particles: [],
    distance: 0,
    score: 0,
    lives: START_LIVES,
    time: 0,
    spawnTimer: 1.1,
    cornTimer: 0.7,
    baleTimer: 3.2,
    escaped: false,
    caught: false,
    nearMissAwarded: new Set(),
  };
}

function turkeyBox(world) {
  const t = world.turkey;
  const shrink = t.ducking ? 16 : 0;
  return { x: t.x - 22, y: t.y - t.h + shrink, w: 46, h: t.h - shrink };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnHazard(world, stage) {
  const roll = worldRng(world);
  const kind = roll < 0.38 ? 'oven' : roll < 0.74 ? 'knife' : 'fence';
  if (kind === 'oven') {
    world.hazards.push({ kind, x: 1010, y: GROUND_Y, w: 64, h: 58, heat: 0 });
  } else if (kind === 'knife') {
    // Carving knives are thrown from the kitchen door ahead: they fly low
    // and fast, so ducking or a well-timed jump is the answer.
    world.hazards.push({ kind, x: 1010, y: GROUND_Y - randomBetween(worldRngFn(world), 18, 64), w: 46, h: 14, spin: 0, speed: 210 * stage.hazardRate });
  } else {
    world.hazards.push({ kind, x: 1010, y: GROUND_Y, w: 16, h: 40 });
  }
}

// The world keeps its generator on the object so spawning stays seeded.
function worldRng(world) { return world._rng(); }
function worldRngFn(world) { return world._rng; }

export function attachRandom(world, seed) {
  world._rng = createRandom(seed ^ 0x9e3779b9);
  return world;
}

export function updateWorld(world, input, dt, events) {
  if (world.escaped || world.caught) return;
  world.time += dt;
  const stage = stageForDistance(world.distance);
  const t = world.turkey;

  // --- Tilly moves: the player steers, the world scrolls past her. ---
  let vx = 0;
  if (input.left) vx -= TURKEY_SPEED;
  if (input.right) vx += TURKEY_SPEED;
  t.x = Math.max(120, Math.min(620, t.x + vx * dt));
  t.ducking = input.ducking && t.y >= GROUND_Y;
  if (input.takeJump() && t.y >= GROUND_Y && !t.ducking) {
    t.vy = JUMP_VELOCITY;
    events.push('jump');
  }
  t.vy += GRAVITY * dt;
  t.y = Math.min(GROUND_Y, t.y + t.vy * dt);
  if (t.y >= GROUND_Y) t.vy = 0;

  const scroll = 235 * dt;
  world.distance += scroll * 0.055;
  world.score += Math.floor(world.distance) > Math.floor(world.distance - scroll * 0.055)
    ? 1 : 0;

  // Hiding in a hay bale: Bram loses the trail while she holds still in
  // one, and every full second hidden earns a "lost him!" bonus — hiding
  // is a real choice, not just a pause, because the clock and the hazards
  // keep coming while she crouches.
  t.hiding = false;
  if (input.hiding) {
    for (const bale of world.bales) {
      if (Math.abs(bale.x - t.x) < 44 && t.y >= GROUND_Y) t.hiding = true;
    }
  }
  if (t.hiding) {
    world._hideClock = (world._hideClock || 0) + dt;
    if (world._hideClock >= 1) {
      world._hideClock = 0;
      world.score += 15;
      events.push('nearMiss');
    }
  } else {
    world._hideClock = 0;
  }

  // --- Farmer Bram: chases what he sees, searches where he lost her. ---
  const farmer = world.farmer;
  const chaseSpeed = stage.farmerSpeed * (t.hiding ? 0.25 : 1);
  if (t.hiding) {
    farmer.searching += dt;
    farmer.shout = farmer.searching > 0.4 ? 'Where did that bird go?' : '';
    farmer.x = Math.max(10, farmer.x - 26 * dt);
  } else {
    farmer.searching = 0;
    farmer.shout = farmer.x > t.x - 190 ? 'Come back, dinner!' : '';
    farmer.x += chaseSpeed * dt * 0.62;
    // The turkey's own running pulls her away from him over time.
    farmer.x -= scroll * (t.x > 260 ? 0.55 : 0.3);
  }
  farmer.x = Math.max(6, farmer.x);
  if (farmer.x + farmer.w > t.x - 18 && t.y >= GROUND_Y - 4 && world.time > (t.invincibleUntil || 0)) {
    world.caught = true;
    events.push('caught');
    return;
  }

  // --- Spawning: hazards, corn and hay bales drift in from the right. ---
  world.spawnTimer -= dt * stage.hazardRate;
  if (world.spawnTimer <= 0) {
    spawnHazard(world, stage);
    world.spawnTimer = randomBetween(world._rng, 0.85, 1.5);
  }
  world.cornTimer -= dt;
  if (world.cornTimer <= 0) {
    world.corns.push({ x: 1010, y: GROUND_Y - randomBetween(world._rng, 26, 120), w: 22, h: 30, taken: false });
    world.cornTimer = randomBetween(world._rng, 0.9, 1.9);
  }
  world.baleTimer -= dt;
  if (world.baleTimer <= 0) {
    world.bales.push({ x: 1010, y: GROUND_Y, w: 58, h: 42 });
    world.baleTimer = randomBetween(world._rng, 4.5, 7.5);
  }

  moveAndCollide(world, scroll, dt, events);

  if (world.distance >= FREEDOM_DISTANCE) {
    world.escaped = true;
    world.score += 500;
    events.push('escaped');
  }
}

function moveAndCollide(world, scroll, dt, events) {
  const box = turkeyBox(world);
  const t = world.turkey;

  for (const hazard of world.hazards) {
    hazard.x -= scroll + (hazard.speed || 0) * dt;
    if (hazard.kind === 'knife') hazard.spin = (hazard.spin || 0) + dt * 9;
    if (hazard.kind === 'oven') hazard.heat = (hazard.heat || 0) + dt * 3;
    const hazardBox = hazard.kind === 'knife'
      ? { x: hazard.x, y: hazard.y - 8, w: hazard.w, h: 18 }
      : { x: hazard.x, y: hazard.y - hazard.h, w: hazard.w, h: hazard.h };
    if (!world.nearMissAwarded.has(hazard) && hazard.x + hazard.w < box.x - 6 && hazard.x > box.x - 90) {
      world.nearMissAwarded.add(hazard);
      world.score += 10;
      events.push('nearMiss');
      burst(world, t.x, t.y - 40, '#ffd166', 4);
    }
    if (boxesOverlap(box, hazardBox) && world.time > (t.invincibleUntil || 0)) {
      world.lives -= 1;
      t.invincibleUntil = world.time + 1.6;
      hazard.x = -999;
      events.push('hurt');
      burst(world, t.x, t.y - 24, '#e63946', 10);
      if (world.lives <= 0) {
        world.caught = true;
        events.push('caught');
      }
    }
  }
  world.hazards = world.hazards.filter((h) => h.x > -80);

  for (const corn of world.corns) {
    corn.x -= scroll;
    if (!corn.taken && boxesOverlap(box, corn)) {
      corn.taken = true;
      world.score += 25;
      events.push('corn');
      burst(world, corn.x, corn.y, '#ffe66d', 6);
    }
  }
  world.corns = world.corns.filter((c) => c.x > -40 && !c.taken);

  for (const bale of world.bales) bale.x -= scroll;
  world.bales = world.bales.filter((b) => b.x > -80);

  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 500 * dt;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
}

export function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = world._rng() * Math.PI * 2;
    const speed = 60 + world._rng() * 130;
    world.particles.push({
      x, y, color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.45 + world._rng() * 0.3,
    });
  }
}

export function freedomProgress(world) {
  return Math.min(1, world.distance / FREEDOM_DISTANCE);
}
