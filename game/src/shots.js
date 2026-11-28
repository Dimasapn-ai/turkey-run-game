// Deterministic screenshot scenes for Gobble Run. Opening the game with
// ?shot=start, ?shot=play or ?shot=end (and an optional &seed=) freezes a
// composed scene rendered by the game's own code, so the maker's
// screenshots in screenshots/ are honest renders of the real game.
import { createWorld, attachRandom } from './world.js';
import { GROUND_Y } from './config.js';

export function parseShotRequest(location) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || 7) >>> 0;
  return { shot, seed };
}

export function buildShotWorld(shot, seed) {
  const world = attachRandom(createWorld(seed), seed);
  world.time = 2.4;
  if (shot === 'play') {
    world.distance = 864;
    world.score = 1240;
    world.lives = 2;
    world.turkey.x = 430;
    world.turkey.y = GROUND_Y - 96;
    world.farmer.x = 120;
    world.farmer.shout = 'Come back, dinner!';
    world.hazards.push(
      { kind: 'oven', x: 700, y: GROUND_Y, w: 64, h: 58, heat: 1.6 },
      { kind: 'knife', x: 590, y: GROUND_Y - 132, w: 46, h: 14, spin: 0.7, speed: 0 },
      { kind: 'fence', x: 852, y: GROUND_Y, w: 16, h: 40 },
    );
    world.corns.push(
      { x: 505, y: GROUND_Y - 128, w: 22, h: 30, taken: false },
      { x: 330, y: GROUND_Y - 44, w: 22, h: 30, taken: false },
    );
    world.bales.push({ x: 238, y: GROUND_Y, w: 58, h: 42 });
  } else if (shot === 'end') {
    world.distance = 1996;
    world.score = 2875;
    world.lives = 1;
    world.escaped = true;
    world.turkey.x = 560;
    world.farmer.x = 60;
    world.farmer.shout = 'She got away...';
  } else if (shot === 'caught') {
    world.distance = 1120;
    world.score = 1610;
    world.lives = 0;
    world.caught = true;
    world.turkey.x = 380;
    world.farmer.x = 316;
  }
  return world;
}

export function shotScreenKind(shot) {
  if (shot === 'play') return 'play';
  if (shot === 'end') return 'escaped';
  if (shot === 'caught') return 'caught';
  return 'title';
}
