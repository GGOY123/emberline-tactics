// Particles, floating combat text, arrow arcs, impact rings and a tiny screen shake. The
// rules stay pure; main.js hands finished combat results and movement here to be dressed.
// All visuals use a separate seeded stream, so a staged screenshot stays identical.

import { BOARD, PALETTE } from './config.js';
import { createRandom } from './random.js';

const TAU = Math.PI * 2;
const MAX_PARTICLES = 420;

function tileCentre(x, y) {
  return { x: BOARD.x + x * BOARD.tile + BOARD.tile / 2, y: BOARD.y + y * BOARD.tile + BOARD.tile / 2 };
}

export function createEffects(seed = 1) {
  const random = createRandom((seed ^ 0x5bd1e995) | 0);
  const particles = [];
  const floaters = [];
  const projectiles = [];
  const rings = [];
  const shake = { time: 0, amount: 0, x: 0, y: 0 };

  function spark(x, y, count, colour, speed = 70) {
    for (let index = 0; index < count && particles.length < MAX_PARTICLES; index += 1) {
      const angle = random() * TAU;
      const velocity = speed * (0.35 + random() * 0.9);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 20,
        life: 0.5 + random() * 0.55,
        maxLife: 1.05,
        size: 1.5 + random() * 2.6,
        colour,
        gravity: 95 + random() * 60,
      });
    }
  }

  function float(tile, text, tone, delay = 0) {
    const centre = tileCentre(tile.x, tile.y);
    floaters.push({
      x: centre.x + (random() - 0.5) * 12,
      y: centre.y - 24,
      text,
      tone,
      life: 1.15 + delay,
      maxLife: 1.15 + delay,
      delay,
      vy: -34,
    });
  }

  function ring(tile, colour, size = 26) {
    const centre = tileCentre(tile.x, tile.y);
    rings.push({ x: centre.x, y: centre.y - 6, life: 0.42, maxLife: 0.42, colour, size });
  }

  function impact(tile, colour) {
    spark(tileCentre(tile.x, tile.y).x, tileCentre(tile.x, tile.y).y - 6, 11, colour, 90);
    ring(tile, colour);
  }

  function onMove(unit) {
    const centre = tileCentre(unit.x, unit.y);
    spark(centre.x, centre.y + 17, 5, 'rgba(150, 178, 174, 0.8)', 34);
  }

  function onAttack(state, result) {
    const from = tileCentre(result.from.x, result.from.y);
    const to = tileCentre(result.to.x, result.to.y);
    if (result.kind === 'push') {
      projectiles.push({
        from,
        to,
        life: 0.3,
        maxLife: 0.3,
        kind: 'wave',
        target: result.to,
        colour: 'rgba(123, 226, 230, 0.9)',
        landed: false,
      });
      return;
    }
    if (result.kind === 'attack') {
      projectiles.push({
        from,
        to,
        life: 0.24,
        maxLife: 0.24,
        kind: 'arrow',
        target: result.to,
        colour: result.hit ? 'rgba(255, 226, 156, 0.95)' : 'rgba(190, 180, 160, 0.7)',
        landed: false,
        hit: result.hit,
      });
    }
  }

  function onResolved(state, result) {
    if (!result) return;
    if (result.hit) {
      impact(result.to, result.crit ? PALETTE.lanternGlow : 'rgba(255, 138, 106, 0.9)');
    } else if (result.missReason) {
      const centre = tileCentre(result.to.x, result.to.y);
      spark(centre.x + 14, centre.y - 6, 4, 'rgba(170, 194, 189, 0.7)', 35);
    }
    for (const item of result.floats) float(item, item.text, item.tone);
    if (result.counter && result.counter.damage > 0) {
      ring(result.from, 'rgba(232, 97, 82, 0.8)', 22);
    }
    if (result.killed) {
      const centre = tileCentre(result.to.x, result.to.y);
      spark(centre.x, centre.y - 4, 30, 'rgba(255, 156, 92, 0.95)', 120);
      spark(centre.x, centre.y - 4, 16, 'rgba(255, 226, 156, 0.9)', 70);
      ring(result.to, 'rgba(255, 180, 96, 0.9)', 36);
    }
    if (result.shake) shakeScreen(0.28, 4.5);
    if (state.stats.kills >= 0 && result.killed && result.kind === 'attack') spark(tileCentre(result.to.x, result.to.y).x, tileCentre(result.to.x, result.to.y).y, 12, 'rgba(255, 200, 120, 0.9)', 90);
  }

  function onHeal(result) {
    if (!result) return;
    const centre = tileCentre(result.to.x, result.to.y);
    spark(centre.x, centre.y, 12, 'rgba(130, 230, 180, 0.9)', 45);
    for (const item of result.floats) float(item, item.text, item.tone);
  }

  function onDeath(unit) {
    const centre = tileCentre(unit.x, unit.y);
    spark(centre.x, centre.y - 4, 26, 'rgba(255, 150, 90, 0.95)', 110);
  }

  function shakeScreen(time, amount) {
    shake.time = Math.max(shake.time, time);
    shake.amount = Math.max(shake.amount, amount);
  }

  function shakeOffset() {
    if (shake.time <= 0) return { x: 0, y: 0 };
    return { x: shake.x, y: shake.y };
  }

  function update(dt) {
    if (shake.time > 0) {
      shake.time = Math.max(0, shake.time - dt);
      const strength = shake.amount * (shake.time / 0.28);
      shake.x = (random() - 0.5) * 2 * strength;
      shake.y = (random() - 0.5) * 2 * strength;
      if (shake.time === 0) {
        shake.x = 0;
        shake.y = 0;
        shake.amount = 0;
      }
    }

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
    }

    for (let index = floaters.length - 1; index >= 0; index -= 1) {
      const floater = floaters[index];
      if (floater.delay > 0) {
        floater.delay -= dt;
        continue;
      }
      floater.life -= dt;
      floater.y += floater.vy * dt;
      if (floater.life <= 0) floaters.splice(index, 1);
    }

    for (let index = projectiles.length - 1; index >= 0; index -= 1) {
      const projectile = projectiles[index];
      projectile.life -= dt;
      if (!projectile.landed && projectile.life <= projectile.maxLife * 0.35) {
        projectile.landed = true;
        impact(projectile.target, projectile.colour);
      }
      if (projectile.life <= 0) projectiles.splice(index, 1);
    }

    for (let index = rings.length - 1; index >= 0; index -= 1) {
      const ringItem = rings[index];
      ringItem.life -= dt;
      if (ringItem.life <= 0) rings.splice(index, 1);
    }
  }

  function draw(ctx) {
    for (const ringItem of rings) {
      const progress = 1 - ringItem.life / ringItem.maxLife;
      ctx.strokeStyle = ringItem.colour;
      ctx.globalAlpha = (1 - progress) * 0.85;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ringItem.x, ringItem.y, ringItem.size * (0.55 + progress * 1.1), 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (const projectile of projectiles) {
      const progress = Math.max(0, Math.min(1, 1 - projectile.life / projectile.maxLife));
      const x = projectile.from.x + (projectile.to.x - projectile.from.x) * progress;
      const baseY = projectile.from.y + (projectile.to.y - projectile.from.y) * progress;
      const y = baseY - Math.sin(progress * Math.PI) * 34;
      ctx.strokeStyle = projectile.colour;
      ctx.lineWidth = projectile.kind === 'wave' ? 4 : 2;
      ctx.beginPath();
      if (projectile.kind === 'wave') {
        ctx.arc(x, y + 10, 13, Math.PI * 0.1, Math.PI * 1.1);
      } else {
        ctx.moveTo(x - (projectile.to.x - projectile.from.x) * 0.012, y - (projectile.to.y - projectile.from.y) * 0.012);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (projectile.kind === 'arrow') {
        ctx.fillStyle = projectile.colour;
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, TAU);
        ctx.fill();
      }
    }

    for (const particle of particles) {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.colour;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * (0.4 + alpha * 0.8), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const floater of floaters) {
      if (floater.delay > 0) continue;
      const alpha = Math.max(0, Math.min(1, floater.life / (floater.maxLife * 0.55)));
      ctx.globalAlpha = alpha;
      ctx.font = floater.tone === 'miss' ? '700 13px system-ui, sans-serif' : floater.tone === 'crit' ? '800 20px system-ui, sans-serif' : '800 16px system-ui, sans-serif';
      ctx.fillStyle =
        floater.tone === 'miss'
          ? 'rgba(190, 210, 205, 0.95)'
          : floater.tone === 'crit'
            ? PALETTE.warn
            : floater.tone === 'heal'
              ? PALETTE.good
              : floater.tone === 'kill'
                ? PALETTE.enemyGlow
                : PALETTE.text;
      ctx.strokeStyle = 'rgba(5, 10, 12, 0.8)';
      ctx.lineWidth = 3;
      ctx.strokeText(floater.text, floater.x, floater.y);
      ctx.fillText(floater.text, floater.x, floater.y);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  return {
    onMove,
    onAttack,
    onResolved,
    onHeal,
    onDeath,
    shakeScreen,
    shakeOffset,
    update,
    draw,
    particles,
    floaters,
  };
}
