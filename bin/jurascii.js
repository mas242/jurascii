#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { Scene } from '../src/scene.js';
import { Screen } from '../src/screen.js';

const HELP = `jurascii - a prehistoric world for your terminal

Usage: jurascii [options]

Options:
  -h, --help      show this help
  -v, --version   show the version

Keys:
  q   quit (Ctrl+C and Esc work too)
  p   pause / resume
  r   redraw with a brand new world`;

const FPS = 20;
const { stdin, stdout } = process;

const [arg] = process.argv.slice(2);
if (arg === '-h' || arg === '--help') {
  console.log(HELP);
} else if (arg === '-v' || arg === '--version') {
  console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
} else if (arg !== undefined) {
  console.error(`jurascii: unknown option '${arg}'\n\n${HELP}`);
  process.exitCode = 2;
} else if (!stdout.isTTY || !stdin.isTTY) {
  console.error('jurascii needs to run directly in a terminal.');
  process.exitCode = 1;
} else {
  run();
}

function run() {
  const size = () => [stdout.columns || 80, stdout.rows || 24];
  const screen = new Screen(...size());
  const scene = new Scene(...size());
  let paused = false;
  let last = Date.now();

  // Alternate screen, hidden cursor, no line wrap; all undone on the way out.
  stdout.write('\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[2J');
  process.on('exit', () => {
    stdin.setRawMode(false);
    stdout.write('\x1b[0m\x1b[?7h\x1b[?25h\x1b[?1049l');
  });
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(0));

  const restart = () => {
    screen.resize(...size());
    scene.reset(...size());
    stdout.write('\x1b[0m\x1b[2J');
  };

  stdin.setRawMode(true);
  stdin.setEncoding('utf8');
  stdin.on('data', (key) => {
    if (['q', 'Q', '\x03', '\x1b'].includes(key)) process.exit(0);
    if (key === 'p' || key === 'P') paused = !paused;
    if (key === 'r' || key === 'R') restart();
  });
  stdout.on('resize', restart);

  setInterval(() => {
    const now = Date.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (stdout.writableNeedDrain) return; // slow terminal: let it catch up
    if (!paused) scene.update(dt);
    scene.draw(screen);
    const frame = screen.flush();
    if (frame) stdout.write(frame);
  }, 1000 / FPS);
}
