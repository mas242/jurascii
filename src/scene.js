import * as art from './sprites.js';

const rand = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const HIDES = [40, 46, 71, 76, 79, 44, 39, 75, 99, 135, 170, 203, 209, 214, 220, 180];
const ACCENTS = [196, 202, 208, 220, 226, 118, 51, 45, 201, 213, 141, 229];
const LEAVES = [22, 28, 34, 40, 64, 70];
// The beach, from the water's edge down to the grass.
const BEACH = [
  { pattern: "_.-'-._..--.__.-''-.__.--._", color: 223 },
  { pattern: ".:. .::. :.. .:.:. ..: .::. . :.", color: 180 },
  { pattern: "'-.__.--''-._.-'--.__..-''--._.-", color: 137 },
];
const LAVA_COLORS = [196, 202, 208, 214, 226];

// How far apart (in rows) two walkers can stand and still touch.
const REACH = 3;

export class Scene {
  constructor(width, height) {
    this.reset(width, height);
  }

  reset(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.entities = [];
    this.lastSpecial = null;
    this.specialDelay = 1;
    this.eruptionIn = rand(8, 20);
    this.eruptionLeft = 0;

    // Sky on top, a lake at the horizon, a beach, then the plain where everyone walks.
    this.lakeTop = Math.max(8, Math.floor(height * 0.36));
    this.beachTop = this.lakeTop + 3;
    this.beach = height >= 20 ? BEACH : BEACH.slice(0, 1);
    this.groundTop = this.beachTop + this.beach.length - 1; // walkers stay below this row

    this.addScenery();
    const plain = Math.max(1, height - this.groundTop) * width;
    const count = Math.max(3, Math.round(plain / 220));
    for (let i = 0; i < count; i++) this.addSmallDino(true);
  }

  // ------------------------------------------------------------- entities

  add(props) {
    const entity = {
      x: 0, y: 0, z: 0, vx: 0, vy: 0, hop: 0, dir: 'right', age: 0,
      animate: 0, color: props.sprite.color ?? 250, accent: art.WHITE, dead: false,
      ...props,
    };
    this.entities.push(entity);
    return entity;
  }

  // A creature that walks across the plain. `foot` is the row it stands on;
  // lower on the screen means nearer, so it is drawn in front.
  addWalker(sprite, { speed, dir = pick(['left', 'right']), foot = this.randomFoot(), offset = 0, onScreen = false, ...rest }) {
    const right = dir === 'right';
    const x = onScreen
      ? rand(0, Math.max(1, this.width - sprite.width))
      : right ? -sprite.width - offset : this.width + offset;
    return this.add({
      sprite, dir, foot, x,
      y: foot - sprite.height + 1,
      z: 10 + foot,
      vx: right ? speed : -speed,
      animate: Math.max(2, speed / 2.5),
      color: pick(HIDES),
      accent: pick(ACCENTS),
      ...rest,
    });
  }

  randomFoot() {
    return randInt(Math.min(this.groundTop + 1, this.height - 1), this.height - 1);
  }

  addSmallDino(onScreen = false) {
    this.addWalker(pick(art.SMALL_DINOS), {
      kind: 'small',
      speed: rand(3, 11),
      onScreen,
      onDeath: () => this.addSmallDino(),
    });
  }

  // -------------------------------------------------------------- scenery

  addScenery() {
    const { width, height } = this;

    this.volcano = this.add({
      sprite: art.VOLCANO, animate: 2, z: 2,
      x: Math.max(0, width - art.VOLCANO.width - 4),
      y: this.lakeTop - art.VOLCANO.height,
    });

    for (let i = 0; i < Math.max(1, Math.round(width / 50)); i++) this.addCloud(true);

    this.pebbles = [];
    for (let y = this.groundTop + 1; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (Math.random() < 0.035) {
          this.pebbles.push({ x, y, char: pick(['.', ',', '"', "'", '_']), color: pick([22, 58, 64, 94, 101]) });
        }
      }
    }

    for (let i = 0; i < Math.max(1, Math.round(width / 60)); i++) {
      this.addPlant(art.PALM, { color: art.PALM.color });
    }
    for (let i = 0; i < Math.round(width / 12); i++) this.addFern();
  }

  addCloud(onScreen = false) {
    const sprite = pick(art.CLOUDS);
    this.add({
      sprite, z: 1, vx: rand(0.4, 1.2), y: randInt(0, Math.max(0, this.lakeTop - 7)),
      x: onScreen ? rand(0, this.width) : -sprite.width,
      onDeath: () => this.addCloud(),
    });
  }

  addPlant(sprite, props) {
    const foot = this.randomFoot();
    this.add({
      sprite, z: 10 + foot - 0.5, animate: rand(0.5, 1.1), age: rand(0, 3),
      x: randInt(0, Math.max(0, this.width - sprite.width)),
      y: foot - sprite.height + 1,
      ...props,
    });
  }

  // Ferns wither after several minutes and sprout somewhere else.
  addFern() {
    this.addPlant(pick(art.FERNS), {
      color: pick(LEAVES), life: rand(480, 720), onDeath: () => this.addFern(),
    });
  }

  updateVolcano(dt) {
    const x = this.volcano.x + art.CRATER.x;
    const y = this.volcano.y;
    if (Math.random() < dt * 1.2) {
      this.add({
        sprite: art.SMOKE, animate: 0.9, life: 5.4, z: 1.5,
        x: x + rand(0, art.CRATER.width - 2), y: y - 0.5, vx: rand(0.2, 1.2), vy: rand(-1.4, -0.7),
      });
    }

    this.eruptionIn -= dt;
    if (this.eruptionIn <= 0) {
      this.eruptionIn = rand(30, 70);
      this.eruptionLeft = rand(3, 5);
    }
    if (this.eruptionLeft <= 0) return;
    this.eruptionLeft -= dt;
    for (let due = dt * 22; due > 0; due--) {
      if (Math.random() > due) continue;
      this.add({
        sprite: pick(art.LAVA), color: pick(LAVA_COLORS), z: 2.5, life: 4,
        x: x + rand(1, art.CRATER.width - 1), y, vx: rand(-9, 9), vy: rand(-9, -3),
        update: (self, step) => {
          self.vy += 9 * step;
          if (self.y >= this.lakeTop) self.dead = true;
        },
      });
    }
  }

  // ------------------------------------------------------------- specials
  // Like asciiquarium, one special visitor at a time; the next arrives after
  // the last has left.

  addSpecial(name = pick(Object.keys(SPECIALS).filter((n) => n !== this.lastSpecial))) {
    this.lastSpecial = name;
    SPECIALS[name](this);
  }

  // ----------------------------------------------------------------- loop

  update(dt) {
    this.time += dt;
    this.updateVolcano(dt);

    for (const e of [...this.entities]) {
      if (e.dead) continue;
      e.age += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.update?.(e, dt);
      if (e.life !== undefined && e.age > e.life) e.dead = true;
      if (this.hasLeft(e)) e.dead = true;
    }

    const dead = this.entities.filter((e) => e.dead);
    this.entities = this.entities.filter((e) => !e.dead);
    for (const e of dead) e.onDeath?.();

    if (!this.entities.some((e) => e.special)) {
      this.specialDelay -= dt;
      if (this.specialDelay <= 0) {
        this.specialDelay = rand(1, 4);
        this.addSpecial();
      }
    }
  }

  // Off screen and heading further away.
  hasLeft(e) {
    return (e.vx > 0 && e.x > this.width) || (e.vx < 0 && e.x + e.sprite.width < 0)
      || (e.vy < 0 && e.y + e.sprite.height < 0) || (e.vy > 0 && e.y > this.height);
  }

  draw(screen) {
    screen.clear();
    for (const p of this.pebbles) screen.set(p.x, p.y, p.char, p.color);
    this.beach.forEach(({ pattern, color }, row) => {
      for (let x = 0; x < this.width; x++) {
        screen.set(x, this.beachTop + row, pattern[x % pattern.length], color);
      }
    });
    const layers = [...this.entities, ...[0, 1, 2].map((row) => ({ z: 4 + row, row }))];
    layers.sort((a, b) => a.z - b.z);
    for (const layer of layers) {
      if (layer.row !== undefined) this.drawWaves(screen, layer.row);
      else this.drawEntity(screen, layer);
    }
  }

  drawWaves(screen, row) {
    const pattern = ['~~~~~^^^~~~~~~^^~~~~', '^~~  ~~^^~   ~~~ ^^~', ' ~~    ^~~~   ~~    '][row];
    const drift = Math.floor(this.time * (0.8 + row * 0.5)) * (row % 2 ? -1 : 1);
    for (let x = 0; x < this.width; x++) {
      const i = (((x + drift) % pattern.length) + pattern.length) % pattern.length;
      if (pattern[i] !== ' ') {
        screen.set(x, this.lakeTop + row, pattern[i], pattern[i] === '^' ? 123 : [39, 33, 27][row]);
      }
    }
  }

  drawEntity(screen, e) {
    const frames = e.sprite[e.dir];
    const step = Math.floor(e.age * e.animate);
    const frame = frames[e.life !== undefined && e.once ? Math.min(step, frames.length - 1) : step % frames.length];
    const left = Math.round(e.x);
    const top = Math.round(e.y - e.hop);
    frame.forEach((row, dy) => row.forEach((cell, dx) => {
      if (!cell) return;
      const paint = e.sprite.paint[cell.key];
      screen.set(left + dx, top + dy, cell.char, paint === 'accent' ? e.accent : paint ?? e.color);
    }));
  }
}

// ------------------------------------------------------------------ specials

export const SPECIALS = {
  // Hunts the plain, eating any small dino its jaws reach.
  trex(scene) {
    const { width: spriteWidth } = art.TREX;
    const mouth = art.TREX_MOUTH;
    let nextRoar = rand(1.5, 3);
    scene.addWalker(art.TREX, {
      special: true, speed: 13, color: pick([70, 100, 130, 136, 167]), animate: 4,
      update: (self) => {
        const right = self.dir === 'right';
        const mouthX = self.x + (right ? mouth.x : spriteWidth - mouth.x - mouth.width);
        for (const prey of scene.entities) {
          if (prey.kind !== 'small' || prey.dead || prey.caught) continue;
          if (Math.abs(prey.foot - self.foot) > REACH) continue;
          if (prey.x + prey.sprite.width / 2 < mouthX || prey.x + prey.sprite.width / 2 > mouthX + mouth.width) continue;
          prey.dead = true;
          scene.add({
            sprite: art.SPLAT, animate: 4, life: 1.2, once: true, z: self.z + 0.5,
            x: mouthX + 1, y: prey.y,
          });
        }
        if (self.age > nextRoar) {
          nextRoar = self.age + rand(3, 6);
          const roar = art.text('RAAAWR!', art.YELLOW);
          scene.add({
            sprite: roar, life: 1.2, vx: self.vx, z: 99,
            x: right ? self.x + 23 : self.x + 2, y: Math.max(0, self.y - 1),
          });
        }
      },
    });
  },

  brachiosaurus(scene) {
    scene.addWalker(art.BRACHIOSAURUS, { special: true, speed: 5, animate: 1.5 });
  },

  // Swims along the lake, half hidden by the waves.
  plesiosaur(scene) {
    scene.addWalker(art.PLESIOSAUR, {
      special: true, speed: 6, foot: scene.lakeTop, z: 4.5, animate: 2.5,
    });
  },

  // Swoops down, snatches a small dino and carries it off.
  snatcher(scene) {
    const dir = pick(['left', 'right']);
    const sprite = art.GIANT_PTEROSAUR;
    // Go for whoever is nearest the middle, so they can't wander off first.
    const onScreen = (e) => e.x > 0 && e.x + e.sprite.width < scene.width;
    const fromMiddle = (e) => Math.abs(e.x + e.sprite.width / 2 - scene.width / 2);
    let prey = scene.entities
      .filter((e) => e.kind === 'small' && onScreen(e))
      .sort((m, n) => fromMiddle(m) - fromMiddle(n))[0];
    let climbing = !prey;
    const right = dir === 'right';
    scene.add({
      sprite, dir, special: true, z: 98, animate: 3, color: pick(HIDES), accent: pick(ACCENTS),
      x: right ? -sprite.width : scene.width, y: climbing ? 0 : -2, vx: right ? 22 : -22,
      update: (self, dt) => {
        if (!climbing) {
          if (prey.dead) {
            prey = null;
            climbing = true;
          } else {
            // Steer so that our feet meet the prey's back.
            const dx = prey.x + prey.sprite.width / 2 - (self.x + sprite.width / 2);
            const dy = prey.y - (self.y + sprite.height - 2);
            const distance = Math.hypot(dx, dy * 2);
            const stride = 26 * dt;
            if (distance <= stride + 1) {
              prey.caught = true;
              climbing = true;
            } else {
              self.x += (dx / distance) * stride - self.vx * dt;
              self.y += (dy / distance) * stride;
              self.dir = dx < 0 ? 'left' : 'right';
              self.vx = Math.abs(self.vx) * Math.sign(dx || 1);
            }
          }
        }
        if (climbing) {
          self.vy = -7;
          self.vx = (self.dir === 'right' ? 1 : -1) * 12;
          if (prey) {
            prey.vx = self.vx;
            prey.vy = 0;
            prey.x = self.x + sprite.width / 2 - prey.sprite.width / 2;
            prey.y = self.y + sprite.height - 2;
            prey.z = 97;
          }
        }
      },
      onDeath: () => { if (prey?.caught) prey.dead = true; },
    });
  },

  // A hunting pack, bounding along one after another.
  raptorPack(scene) {
    const dir = pick(['left', 'right']);
    const foot = scene.randomFoot();
    const color = pick(HIDES);
    const accent = pick(ACCENTS);
    for (let i = 0; i < 3; i++) {
      scene.addWalker(art.RAPTOR, {
        special: true, speed: 18, dir, foot, color, accent, offset: i * 24,
        update: (self) => { self.hop = Math.max(0, Math.sin(self.age * 5 - i)) * 3; },
      });
    }
  },

  family(scene) {
    const dir = pick(['left', 'right']);
    const foot = scene.randomFoot();
    const color = pick(HIDES);
    const accent = pick(ACCENTS);
    const common = { special: true, speed: 7, dir, foot, color, accent };
    scene.addWalker(art.MOTHER, common);
    for (let i = 0; i < 4; i++) {
      // Everyone starts just off screen, so space them out from mother's tail.
      const offset = art.MOTHER.width + 2 + i * 8;
      scene.addWalker(art.BABY, { ...common, offset, animate: 5 + i * 0.4 });
    }
  },

  flock(scene) {
    const dir = pick(['left', 'right']);
    const color = pick(HIDES);
    const accent = pick(ACCENTS);
    const top = randInt(0, 2);
    [[0, 2], [17, 0], [17, 4], [34, 2]].forEach(([offset, dy], i) => {
      scene.addWalker(art.PTEROSAUR, {
        special: true, speed: 12, dir, offset, color, accent, z: 3, animate: 3 + i * 0.3, y: top + dy,
      });
    });
  },

  meteors(scene) {
    const dir = pick(['left', 'right']);
    for (let i = 0; i < 6; i++) {
      const speed = rand(28, 40);
      scene.add({
        sprite: art.METEOR, dir, special: true, z: 0.5,
        x: rand(0, scene.width - 10), y: -3 - i * rand(4, 9),
        vx: dir === 'right' ? speed : -speed, vy: speed / 4,
        update: (self) => { if (self.y + 2 >= scene.lakeTop) self.dead = true; },
      });
    }
  },
};
