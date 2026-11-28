// Gobble Run rendering: all of the game's autumn art is drawn in code —
// Tilly the turkey with her tail fan, Farmer Bram with his carving fork,
// glowing ovens, spinning knives, hay bales, corn, fences and the woods.
import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, stageForDistance } from './config.js';
import { freedomProgress } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawScene(ctx, world, mode) {
  const stage = stageForDistance(world.distance);
  drawSkyAndStage(ctx, world, stage);
  drawGround(ctx, world);
  for (const bale of world.bales) drawHayBale(ctx, bale);
  drawFreedomGate(ctx, world);
  for (const corn of world.corns) drawCorn(ctx, corn);
  for (const hazard of world.hazards) drawHazard(ctx, hazard);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  if (mode === 'play' || mode === 'paused') drawHud(ctx, world, stage);
}

function drawSkyAndStage(ctx, world, stage) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, stage.sky);
  gradient.addColorStop(0.65, '#f4d58d');
  gradient.addColorStop(1, '#c97b2f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(862, 66, 34, 0, Math.PI * 2);
  ctx.fill();

  // Distant barn, then the farmhouse kitchen with a smoking chimney.
  ctx.fillStyle = '#9d0208';
  ctx.fillRect(90 - (world.distance % 60), 268, 150, 110);
  ctx.fillStyle = '#6a040f';
  ctx.beginPath();
  ctx.moveTo(74 - (world.distance % 60), 268);
  ctx.lineTo(165 - (world.distance % 60), 214);
  ctx.lineTo(256 - (world.distance % 60), 268);
  ctx.fill();
  ctx.fillStyle = '#370617';
  ctx.fillRect(150 - (world.distance % 60), 318, 34, 60);

  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(660, 250, 170, 128);
  ctx.fillStyle = '#495057';
  ctx.fillRect(700, 196, 26, 58);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(713 + Math.sin(world.time * 2) * 4, 176, 13, 0, Math.PI * 2);
  ctx.arc(724, 152, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.fillRect(726, 306, 52, 72);
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(684, 286, 34, 30);

  // Autumn trees scrolling at the horizon.
  ctx.fillStyle = '#bc6c25';
  for (let i = 0; i < 6; i += 1) {
    const tx = ((i * 190 - (world.distance * 2.2) % 1140) + 1140) % 1140 - 90;
    ctx.fillRect(tx, 330, 10, 50);
    ctx.fillStyle = i % 2 ? '#d00000' : '#e85d04';
    ctx.beginPath();
    ctx.arc(tx + 5, 316, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bc6c25';
  }
}

function drawGround(ctx, world) {
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#936639';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 12; i += 1) {
    const gx = ((i * 97 - (world.distance * 13) % 1164) + 1164) % 1164 - 60;
    ctx.fillRect(gx, GROUND_Y + 34 + (i % 3) * 16, 44, 5);
  }
}

function drawFreedomGate(ctx, world) {
  const remaining = 1 - freedomProgress(world);
  if (remaining > 0.12) return;
  const gx = 700 + remaining * 1800;
  ctx.fillStyle = '#283618';
  ctx.fillRect(gx, 238, 16, 214);
  ctx.fillRect(gx + 150, 238, 16, 214);
  ctx.fillStyle = '#606c38';
  roundRect(ctx, gx - 12, 218, 190, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#fefae0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM WOODS', gx + 83, 241);
}

export function drawTurkey(ctx, world) {
  const t = world.turkey;
  const blink = world.time < (t.invincibleUntil || 0) && Math.floor(world.time * 12) % 2 === 0;
  if (blink) return;
  const bob = t.y >= GROUND_Y ? Math.sin(world.time * 14) * 2.4 : 0;
  const bodyY = t.y - 26 + bob - (t.ducking ? -10 : 0);
  ctx.save();
  ctx.translate(t.x, bodyY);
  if (t.hiding) ctx.globalAlpha = 0.45;

  // Tail fan in autumn browns and reds.
  const fan = ['#9d0208', '#dc2f02', '#e85d04', '#f48c06', '#faa307'];
  fan.forEach((color, i) => {
    ctx.save();
    ctx.rotate(-0.7 + i * 0.35);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-26, -16, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Plump body, wing, head, beak and snood.
  ctx.fillStyle = '#7f5539';
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9c6644';
  ctx.beginPath();
  ctx.ellipse(4, 2, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b08968';
  ctx.beginPath();
  ctx.arc(28, -18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(38, -19);
  ctx.lineTo(50, -15);
  ctx.lineTo(38, -11);
  ctx.fill();
  ctx.fillStyle = '#d00000';
  ctx.beginPath();
  ctx.ellipse(42, -8, 3.4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(31, -21, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Running legs.
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 3;
  const legSwing = t.y >= GROUND_Y ? Math.sin(world.time * 16) * 7 : 3;
  ctx.beginPath();
  ctx.moveTo(-6, 16); ctx.lineTo(-6 + legSwing, 27);
  ctx.moveTo(10, 16); ctx.lineTo(10 - legSwing, 27);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, world) {
  const f = world.farmer;
  const stride = Math.sin(world.time * 10) * 5;
  ctx.save();
  ctx.translate(f.x + f.w / 2, GROUND_Y);
  ctx.fillStyle = '#283618';
  ctx.fillRect(-13, -44, 10, 44 + stride * 0.3);
  ctx.fillRect(4, -44, 10, 44 - stride * 0.3);
  ctx.fillStyle = '#4361ee';
  roundRect(ctx, -19, -84, 38, 44, 7);
  ctx.fill();
  ctx.fillStyle = '#e0a458';
  ctx.beginPath();
  ctx.arc(0, -96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#bc6c25';
  ctx.fillRect(-17, -110, 34, 8);
  ctx.fillRect(-9, -122, 18, 13);
  // One arm reaching, the other holding the big carving fork.
  ctx.strokeStyle = '#e0a458';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -76); ctx.lineTo(34, -62 + stride * 0.4);
  ctx.moveTo(-14, -76); ctx.lineTo(-30, -58);
  ctx.stroke();
  ctx.strokeStyle = '#ced4da';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -62 + stride * 0.4); ctx.lineTo(46, -76 + stride * 0.4);
  ctx.moveTo(46, -76 + stride * 0.4); ctx.lineTo(42, -84 + stride * 0.4);
  ctx.moveTo(46, -76 + stride * 0.4); ctx.lineTo(50, -84 + stride * 0.4);
  ctx.stroke();
  ctx.restore();

  if (f.shout) {
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    roundRect(ctx, f.x - 34, GROUND_Y - 168, 168, 30, 12);
    ctx.fill();
    ctx.fillStyle = '#370617';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.shout, f.x + 50, GROUND_Y - 148);
  }
}

function drawHayBale(ctx, bale) {
  ctx.fillStyle = '#dda15e';
  roundRect(ctx, bale.x, bale.y - bale.h, bale.w, bale.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#bc6c25';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bale.x + 10, bale.y - bale.h + 6);
  ctx.lineTo(bale.x + 10, bale.y - 6);
  ctx.moveTo(bale.x + 46, bale.y - bale.h + 6);
  ctx.lineTo(bale.x + 46, bale.y - 6);
  ctx.stroke();
}

function drawCorn(ctx, corn) {
  ctx.save();
  ctx.translate(corn.x + 11, corn.y + 15 + Math.sin(corn.x * 0.05) * 2);
  ctx.fillStyle = '#ffd60a';
  roundRect(ctx, -7, -15, 14, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#606c38';
  ctx.beginPath();
  ctx.ellipse(-9, 8, 6, 13, 0.6, 0, Math.PI * 2);
  ctx.ellipse(9, 8, 6, 13, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHazard(ctx, hazard) {
  if (hazard.kind === 'oven') drawOven(ctx, hazard);
  else if (hazard.kind === 'knife') drawKnife(ctx, hazard);
  else drawFence(ctx, hazard);
}

function drawOven(ctx, hazard) {
  ctx.fillStyle = '#343a40';
  roundRect(ctx, hazard.x, hazard.y - hazard.h, hazard.w, hazard.h, 6);
  ctx.fill();
  const glow = 0.65 + Math.sin(hazard.heat || 0) * 0.3;
  ctx.fillStyle = `rgba(255, ${Math.floor(90 + glow * 60)}, 0, 0.95)`;
  roundRect(ctx, hazard.x + 9, hazard.y - hazard.h + 16, hazard.w - 18, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#e9ecef';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT OVEN', hazard.x + hazard.w / 2, hazard.y - hazard.h + 11);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(hazard.x + 20, hazard.y - hazard.h - 10 - Math.sin(hazard.heat || 0) * 3, 6, 0, Math.PI * 2);
  ctx.arc(hazard.x + 42, hazard.y - hazard.h - 18, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawKnife(ctx, hazard) {
  ctx.save();
  ctx.translate(hazard.x + hazard.w / 2, hazard.y);
  ctx.rotate(Math.sin(hazard.spin || 0) * 0.35);
  ctx.fillStyle = '#dee2e6';
  ctx.beginPath();
  ctx.moveTo(-23, 0);
  ctx.lineTo(8, -7);
  ctx.lineTo(14, 0);
  ctx.lineTo(8, 7);
  ctx.fill();
  ctx.fillStyle = '#7f5539';
  roundRect(ctx, 13, -4, 17, 8, 3);
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, hazard) {
  ctx.fillStyle = '#a98467';
  ctx.fillRect(hazard.x, hazard.y - hazard.h, hazard.w, hazard.h);
  ctx.fillRect(hazard.x - 12, hazard.y - hazard.h + 8, 40, 7);
  ctx.fillRect(hazard.x - 12, hazard.y - 16, 40, 7);
}

export function drawHud(ctx, world, stage) {
  ctx.fillStyle = 'rgba(33, 18, 4, 0.78)';
  roundRect(ctx, 14, 12, 560, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fefae0';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${world.score}`, 28, 46);
  ctx.fillText(`Distance ${Math.floor(world.distance)}m / 2000m`, 168, 46);
  ctx.fillText(`Stage: ${stage.name}`, 408, 46);
  // Lives as little hearts in their own pill, clear of both panels.
  ctx.fillStyle = 'rgba(33,18,4,0.78)';
  roundRect(ctx, 586, 12, 104, 52, 12);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < world.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(606 + i * 32, 32, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fefae0';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVES', 638, 57);
  // Spotted warning: when Bram closes in, the HUD flashes so a narrow
  // escape always feels fair — the player can see the danger coming.
  if (world.farmer.x > world.turkey.x - 210 && !world.turkey.hiding) {
    ctx.fillStyle = Math.floor(world.time * 4) % 2 ? '#e63946' : '#ffd60a';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('! SPOTTED — RUN !', VIEW_WIDTH / 2, 92);
  }
  // Freedom progress bar.
  ctx.fillStyle = 'rgba(33,18,4,0.78)';
  roundRect(ctx, 702, 12, 244, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#606c38';
  roundRect(ctx, 714, 34, 220 * freedomProgress(world), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fefae0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FREEDOM GATE →', 714, 28);
}
