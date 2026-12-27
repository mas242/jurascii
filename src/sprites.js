// All the artwork. Creatures are drawn facing RIGHT; left-facing versions are
// mirrored automatically.
//
// In the art:
//   - spaces before the first and after the last character are see-through
//   - spaces inside the outline are solid
//   - '?' is an explicitly see-through cell
//
// `legs` lists alternative bottom rows, one per animation frame.
// `paint` gives characters a colour: a fixed 256-colour number, or 'accent' for
// the creature's random second colour. Everything else uses its main colour.

const MIRROR = {
  '/': '\\', '\\': '/', '(': ')', ')': '(', '<': '>', '>': '<',
  '[': ']', ']': '[', '{': '}', '}': '{',
};

export const WHITE = 231;
export const YELLOW = 226;
export const ORANGE = 208;
export const RED = 196;
export const GREY = 245;

const EYE = { o: WHITE };

function parse(art) {
  return art.replace(/^\n/, '').replace(/\n[ \t]*$/, '').split('\n');
}

function toCells(rows, width, flip) {
  return rows.map((row) => {
    const text = row.trimEnd();
    const start = text.length - text.trimStart().length;
    const cells = new Array(width).fill(null);
    for (let i = start; i < text.length; i++) {
      if (text[i] === '?') continue;
      const char = text[i];
      cells[flip ? width - 1 - i : i] = { char: flip ? MIRROR[char] ?? char : char, key: char };
    }
    return cells;
  });
}

function sprite(art, { legs, paint = {}, color } = {}) {
  const frames = (Array.isArray(art) ? art : [art]).map(parse);
  const full = legs ? legs.map((l) => [...frames[0], l]) : frames;
  const width = Math.max(...full.flat().map((row) => row.trimEnd().length));
  return {
    width,
    height: Math.max(...full.map((f) => f.length)),
    paint,
    color,
    right: full.map((f) => toCells(f, width, false)),
    left: full.map((f) => toCells(f, width, true)),
  };
}

export function text(string, color) {
  const s = sprite(string, { color });
  return { ...s, left: s.right }; // words must stay readable
}

// ---------------------------------------------------------------- small dinos

const raptor = sprite(String.raw`
              ____
             / o  \__
            /  ,vvvv'
 ._????????/  /
   '-.____/  /
      \     /=
       '-._/
`, { legs: ['       _/ \\_', '        _||_'], paint: { ...EYE, v: WHITE, '=': 'accent' } });

export const SMALL_DINOS = [
  sprite(String.raw`
         ___
 ._?????/ o_>
   '-.__/ /
     \__ /=
`, { legs: ['      /\\', '      ||'], paint: { ...EYE, '=': 'accent' } }),

  raptor,

  // stegosaurus
  sprite(String.raw`
        A  A
     A  AA AA  A
     AA_AA_AA_AA
  __/           \___
 /_                o\
   '--._________.---'
`, { legs: ['       |_|?|_|', '      /_/???\\_\\'], paint: { ...EYE, A: 'accent' } }),

  // triceratops
  sprite(String.raw`
               _
    _______  /# \  //
  _/       \| #  \//
 /           \# o  \_/
/_/\          '-.___>
    '-._____.-'
`, { legs: ['     |_|?|_|', '    /_/???\\_\\'], paint: { ...EYE, '#': 'accent' } }),

  // ankylosaurus
  sprite(String.raw`
       _^_^_^_^_
@@____/^ ^ ^ ^ ^\___
@@----\  ^ ^ ^   o_ >
       '-._____.-'
`, { legs: ['        "????"', '         "??"'], paint: { ...EYE, '^': 'accent', '@': 'accent' } }),

  // parasaurolophus
  sprite(String.raw`
          ==._
            '=\__
             / o \__
 ._?????????/  .----'
   '-._____/  /
      \       /-
       '-.___/
`, { legs: ['       _/ \\_', '        _||_'], paint: { ...EYE, '=': 'accent' } }),

  // pachycephalosaurus
  sprite(String.raw`
            .@@.
           (@@o \_
 ._???????/  .---'
   '-.___/  /
      \    /=
       '-./
`, { legs: ['       / \\_', '       _||'], paint: { ...EYE, '@': 'accent', '=': 'accent' } }),

  // young sauropod
  sprite(String.raw`
                  __
                 / o)_
                /  .--'
      ______???/  /
   .-'  :  '--'  /
._/   :   :     /
'-----.______.-'
`, { legs: ['      |_|?|_|', '     /_/???\\_\\'], paint: { ...EYE, ':': 'accent' } }),
];

export const RAPTOR = raptor;

// ------------------------------------------------------------------ specials

export const TREX = sprite(String.raw`
                    _________
                   /  o      \___
                  |           .  \
                  |    /VVVVVVVVV'
                  |   |
 ._??????????????/     \^^^^^^^/
   \_???????????/       '-----'
     '-._____.-'      /
        \  : : :     |__/=
         '.  : :     |
           '-.      /
`, {
  legs: ['           /  /\\  \\_', '            |  ||  |_', '            _\\  \\/  /'],
  paint: { o: YELLOW, V: WHITE, '^': WHITE, ':': 'accent', '=': WHITE },
});
// Where the bite lands, for the right-facing sprite.
export const TREX_MOUTH = { x: 23, y: 3, width: 10, height: 9 };

export const BRACHIOSAURUS = sprite(String.raw`
                                 ____
                                / o  \__
                               |   _____>
                               |  |
                               |  |
                              /  /
               _________?????/  /
          _.-''   :  :  ''-.'  /
      _.-'   :  :   :  :      /
 __.-'  _.    :   :   :      |
'----'''  \                 /
           '-.   _____   .-'
             |  |?????|  |
`, {
  legs: ['             |__|?????|__|', '            /__/???????\\__\\'],
  paint: { ...EYE, ':': 'accent' },
});

// The neck stretches up and dips while the humps ripple. Nothing shifts sideways
// between frames, or it would seem to jerk backwards as it swims.
const NECK_LOW = String.raw`

                       ____
                      / o  \_
                     |  .vvv'
`;
const NECK_HIGH = String.raw`
                       ____
                      / o  \_
                     |  .vvv'
                     |  |
`;
const BACK_HUMP = String.raw`     ___             |  |
 .__/ : \___.-:-.___/   |`;
const BOTH_HUMPS = String.raw`     ___     ___     |  |
 .__/ : \___/ : \___/   |`;
const FRONT_HUMP = String.raw`             ___     |  |
 .__.-:-.___/ : \___/   |`;
export const PLESIOSAUR = sprite([
  NECK_LOW + BACK_HUMP, NECK_LOW + BOTH_HUMPS, NECK_HIGH + FRONT_HUMP, NECK_HIGH + BOTH_HUMPS,
], { paint: { ...EYE, v: WHITE, ':': 'accent' } });

export const MOTHER = sprite(String.raw`
                   _____
               ___/ o   \__
              /=  .------__)
 ._??????????/   /
   '-._____.'   /
     \  : : :  /-
      '-._____/
`, { legs: ['       |_|?|_|', '      /_/???\\_\\'], paint: { ...EYE, '=': 'accent', ':': 'accent' } });

export const BABY = sprite(String.raw`
    _
 ._/o>
  \_/
`, { legs: ['  /\\', '  ||'], paint: EYE });

export const PTEROSAUR = sprite([String.raw`
   \\
    \\___  __
  -==____\/o_>-
`, String.raw`
     ____  __
  -==____\/o_>-
    //
   //
`], { paint: { ...EYE, '=': 'accent' } });

export const GIANT_PTEROSAUR = sprite([String.raw`
     __
    \  '-._
     \     '-.
      \  :    \    ___
       \  :    \__/== \__
    .___\       ___ o  __>
     '--.______/   \--'
`, String.raw`


                   ___
     __________.__/== \__
    .___        ___ o  __>
     '--./  :  /   \--'
        /  :  /
       /  _.-'
      /.-'
`], { paint: { ...EYE, '=': 'accent', ':': 'accent' } });

// ------------------------------------------------------------------- scenery

export const VOLCANO = sprite([String.raw`
           ______
         _/~*~*~*\_
        /  \*~ /~  \
      _/    ~*  *   \_
     /       ~  ~*    \
   _/        *   ~     \_
  /              *       \
_/                        \_
`, String.raw`
           ______
         _/*~*~*~\_
        /  \~* /*  \
      _/    *~  ~   \_
     /       *  *~    \
   _/        ~   *     \_
  /              ~       \
_/                        \_
`], { color: 95, paint: { '~': RED, '*': ORANGE } });
export const CRATER = { x: 11, width: 6 };

export const FERNS = [
  sprite([' \\|/\n\\\\|//\n \\|/\n  |', '  \\|/\n\\\\|//\n \\|/\n  |'], { paint: { '|': 28 } }),
  sprite(['\\ | /\n \\|/', '\\  |/\n \\|/']),
  sprite([' (\n )\n (\n )', ' )\n (\n )\n (']),
];

export const PALM = sprite([String.raw`
  .--._.--.
 / .-.|.-. \
 '/  \|/  \'
      H
      H
     H
     H
`, String.raw`
   .--._.--.
  / .-.|.-. \
  '/  \|/  \'
      H
      H
     H
     H
`], { color: 34, paint: { H: 137 } });

export const CLOUDS = [
  sprite(String.raw`
     .--.
 .--(    ).--.
(___.__)__.___)
`, { color: 252 }),
  sprite(String.raw`
    .-.
 .-(   )-.
(___._____)
`, { color: 250 }),
];

export const METEOR = sprite(String.raw`
''..
    ''..
        ''@
`, { color: ORANGE, paint: { '@': YELLOW } });

export const SPLAT = sprite([
  '\n\n  >#<',
  '\n \\ | /\n -=#=-\n / | \\',
  '\\  :  /\n  o # o\n-- # --\n  o # o\n/  :  \\',
  'o  .  o\n\n.     .\n\no  .  o',
], { color: RED });

export const SMOKE = sprite(['o', 'O', '()', '( )', '. .'], { color: GREY });
export const LAVA = ['*', 'o', '.'].map((c) => sprite(c));
