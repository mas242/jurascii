import test from 'node:test';
import assert from 'node:assert/strict';
import { Intro } from '../src/intro.js';
import { Scene, SPECIALS } from '../src/scene.js';
import { Screen } from '../src/screen.js';
import * as art from '../src/sprites.js';

const STEP = 0.05;

test('runs for ten minutes at many sizes without breaking or filling up', () => {
  for (const [w, h] of [[80, 24], [200, 60], [20, 8], [1, 1]]) {
    const scene = new Scene(w, h);
    const screen = new Screen(w, h);
    const small = () => scene.entities.filter((e) => e.kind === 'small').length;
    const population = small();
    for (let t = 0; t < 600; t += STEP) {
      scene.update(STEP);
      scene.draw(screen);
      screen.flush();
      assert.equal(screen.chars.length, w * h);
      assert.ok(small() >= population - 5, 'small dinos are replaced');
      assert.ok(scene.entities.length < 600, 'entities are cleaned up');
    }
  }
});

test('every special visitor arrives and eventually leaves', () => {
  for (const name of Object.keys(SPECIALS)) {
    const scene = new Scene(100, 30);
    scene.addSpecial(name);
    const visitors = scene.entities.filter((e) => e.special);
    assert.ok(visitors.length > 0, name);
    for (let t = 0; t < 120; t += STEP) scene.update(STEP);
    assert.ok(visitors.every((e) => !scene.entities.includes(e)), `${name} left`);
  }
});

test('the t-rex eats a small dino in its path', () => {
  const scene = new Scene(100, 30);
  scene.addSpecial('trex');
  const rex = scene.entities.find((e) => e.special);
  const prey = scene.entities.find((e) => e.kind === 'small');
  Object.assign(prey, { x: 40, vx: 0, foot: rex.foot });
  for (let t = 0; t < 12; t += STEP) scene.update(STEP);
  assert.ok(!scene.entities.includes(prey));
});

test('the snatcher carries off a small dino', () => {
  const scene = new Scene(100, 30);
  const prey = scene.entities.find((e) => e.kind === 'small');
  Object.assign(prey, { x: 40, vx: 0 });
  scene.addSpecial('snatcher');
  let caught = false;
  for (let t = 0; t < 30; t += STEP) {
    scene.update(STEP);
    caught ||= scene.entities.some((e) => e.caught);
  }
  assert.ok(caught);
});

test('left-facing art is a mirror image', () => {
  const chars = (row) => row.map((c) => c?.char ?? ' ').join('');
  assert.equal(chars(art.BABY.right[0][1]), ' ._/o>');
  assert.equal(chars(art.BABY.left[0][1]), '<o\\_. ');
});

test('the intro welcomes you, then opens onto the world', () => {
  for (const [w, h] of [[80, 24], [200, 60], [30, 10], [1, 1]]) {
    const intro = new Intro();
    const screen = new Screen(w, h);
    let seen = '';
    for (let t = 0; !intro.done; t += STEP) {
      assert.ok(t < 10, 'the intro ends');
      screen.chars.fill('.');
      intro.draw(screen);
      seen += screen.toString();
      intro.update(STEP);
    }
    if (w >= 30) assert.ok(seen.includes('Welcome to...'));
    assert.equal(seen.includes('Developed by Andelin Software'), w >= 80, 'credit shows when it fits');
    if (w === 30) assert.ok(seen.includes('JURASCII PARK'));
    screen.chars.fill('.');
    intro.draw(screen);
    assert.ok(screen.chars.every((c) => c === '.'), 'the gates are fully open');
  }
});

test('creatures keep their heads still between frames, so they never jerk backwards', () => {
  const creatures = {
    TREX: art.TREX, BRACHIOSAURUS: art.BRACHIOSAURUS, PLESIOSAUR: art.PLESIOSAUR, MOTHER: art.MOTHER,
    BABY: art.BABY, PTEROSAUR: art.PTEROSAUR, GIANT_PTEROSAUR: art.GIANT_PTEROSAUR,
    ...art.SMALL_DINOS,
  };
  for (const [name, sprite] of Object.entries(creatures)) {
    for (const dir of ['left', 'right']) {
      const eyes = sprite[dir].map((frame) => frame.flatMap((row) => row.flatMap((c, x) => (c?.key === 'o' ? [x] : []))).join());
      assert.equal(new Set(eyes).size, 1, `${name} facing ${dir}: ${eyes}`);
    }
  }
});

test('flush sends only what changed, in colour', () => {
  const screen = new Screen(5, 2);
  screen.flush();
  screen.set(2, 1, 'x', 196);
  assert.equal(screen.flush(), '\x1b[2;3H\x1b[38;5;196mx');
  assert.equal(screen.flush(), '');
});
