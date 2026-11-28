// Gobble Run tuning: every number that shapes a run lives here so the
// balance of the escape can be adjusted in one place.
export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;
export const GROUND_Y = 452;
export const GRAVITY = 2100;
export const JUMP_VELOCITY = -820;
export const TURKEY_SPEED = 265;
export const FREEDOM_DISTANCE = 2000;
export const START_LIVES = 3;
export const CORN_SCORE = 25;
export const NEAR_MISS_SCORE = 10;
export const DISTANCE_SCORE_PER_METER = 1;

// The run crosses three stages; each one is faster and meaner.
export const STAGES = [
  { name: 'Farmyard', until: 700, farmerSpeed: 148, hazardRate: 1.0, sky: '#f7b733' },
  { name: 'Kitchen Yard', until: 1400, farmerSpeed: 178, hazardRate: 1.35, sky: '#e2703a' },
  { name: 'Back Woods', until: 2000, farmerSpeed: 205, hazardRate: 1.6, sky: '#7fb069' },
];

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.until) return stage;
  }
  return STAGES[STAGES.length - 1];
}
