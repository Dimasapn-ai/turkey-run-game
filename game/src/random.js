// A tiny seeded random generator so screenshot scenes and practice runs
// are reproducible: the same seed always grows the same farmyard.
export function createRandom(seed) {
  let state = (seed >>> 0) || 123456789;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function randomBetween(nextRandom, low, high) {
  return low + nextRandom() * (high - low);
}

export function randomPick(nextRandom, items) {
  return items[Math.floor(nextRandom() * items.length) % items.length];
}
