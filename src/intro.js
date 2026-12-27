// The opening titles: park gates that announce themselves, then slide apart to
// reveal the world behind them.
import { ORANGE, WHITE, YELLOW } from './sprites.js';

const WOOD = 94;

const WELCOME = 'Welcome to...';
const CREDIT = 'Developed by Andelin Software';
const TYPING_SPEED = 9; // characters a second
const NAME_AT = WELCOME.length / TYPING_SPEED + 0.5;
const OPEN_AT = NAME_AT + 1.4;
const DONE_AT = OPEN_AT + 1.4;

const FONT = {
  J: ['   ##', '   ##', '   ##', '#  ##', ' ### '],
  U: ['#  ##', '#  ##', '#  ##', '#  ##', ' ### '],
  R: ['#### ', '#  ##', '#### ', '# ## ', '#  ##'],
  A: [' ### ', '#  ##', '#####', '#  ##', '#  ##'],
  S: [' ####', '##   ', ' ### ', '   ##', '#### '],
  C: [' ####', '##   ', '##   ', '##   ', ' ####'],
  I: ['##', '##', '##', '##', '##'],
  P: ['#### ', '#  ##', '#### ', '#    ', '#    '],
  K: ['#  ##', '# ## ', '###  ', '# ## ', '#  ##'],
};

const banner = (word) => [0, 1, 2, 3, 4].map((row) => [...word].map((c) => FONT[c][row]).join('  '));

const BIG_NAME = [...banner('JURASCII'), '', ...banner('PARK')];
const SMALL_NAME = ['JURASCII PARK'];

export class Intro {
  constructor() {
    this.time = 0;
  }

  get opening() { return this.time >= OPEN_AT; }

  get done() { return this.time >= DONE_AT; }

  update(dt) {
    this.time += dt;
  }

  // Draws over whatever is already on the screen.
  draw(screen) {
    const { width, height } = screen;
    const middle = Math.floor(width / 2);
    const progress = Math.min(1, Math.max(0, (this.time - OPEN_AT) / (DONE_AT - OPEN_AT)));
    const slide = Math.round(progress ** 2 * (width - middle + 1));

    // Whatever is painted on a gate moves with it.
    const put = (x, y, char, color) => {
      const left = x < middle;
      const to = left ? x - slide : x + slide;
      screen.set(to, y, char, color);
    };

    for (let y = 0; y < height; y++) {
      const rail = y === 0 || y === height - 1;
      for (let x = 0; x < width; x++) {
        const post = x === 0 || x === width - 1 || x === middle - 1 || x === middle;
        // The posts in the middle only show once the gates part, clear of the title.
        const hidden = !rail && !this.opening && (x === middle - 1 || x === middle);
        put(x, y, hidden ? ' ' : post ? '|' : rail ? '=' : ' ', WOOD);
      }
    }

    const fits = width >= BIG_NAME[0].length + 4 && height >= BIG_NAME.length + 6;
    const name = fits ? BIG_NAME : SMALL_NAME;
    const top = Math.max(0, Math.floor((height - name.length - 2) / 2));
    const write = (line, y, color, shown = line.length) => {
      const x = Math.floor((width - line.length) / 2);
      for (let i = 0; i < shown && i < line.length; i++) {
        if (line[i] !== ' ') put(x + i, y, line[i], color);
      }
    };

    write(WELCOME, top, WHITE, Math.floor(this.time * TYPING_SPEED));
    if (this.time >= NAME_AT) {
      name.forEach((line, i) => write(line, top + 2 + i, i < 6 && fits ? ORANGE : YELLOW));

      // A credit under the title, if there is room for it.
      const creditRow = top + name.length + 4;
      if (width >= CREDIT.length + 4 && creditRow < height - 1) write(CREDIT, creditRow, WHITE);
    }
  }
}
