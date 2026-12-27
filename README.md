# Jurascii Park

A prehistoric world for your terminal. Like
[asciiquarium](https://robobunny.com/projects/asciiquarium/html/), but with dinosaurs.

```
                    _________
                   /  o      \___
                  |           .  \
                  |    /VVVVVVVVV'
                  |   |
 ._              /     \^^^^^^^/
   \_           /       '-----'
     '-._____.-'      /
        \  : : :     |__/=
         '.  : :     |
           '-.      /
           /  /\  \_
```

It opens with a "Welcome to... JURASCII PARK" intro. Press any key to skip it,
or run `jurascii --no-intro` to never see it.

## Install

You need [Node.js](https://nodejs.org) 18 or newer. The package and the command are both called
`jurascii`. It runs on Windows, macOS and Linux,
in any terminal with 256 colours, and has no other dependencies.

```
npm install -g jurascii
jurascii
```

To try it without installing: `npx jurascii`. To update to the newest version:

```
npm install -g jurascii@latest
```

On macOS or Linux you can use [Homebrew](https://brew.sh) instead, which installs Node.js
for you:

```
brew install mas242/tap/jurascii
```

To run it from a copy of the code: `npm start`.

## Keys

| Key | |
| --- | --- |
| `q`, `Esc`, `Ctrl+C` | quit |
| `p` | pause / resume |
| `r` | redraw with a brand new world |

## Who lives here

| asciiquarium | Jurascii Park |
| --- | --- |
| fish | eight kinds of small dino, in random colours |
| seaweed | swaying ferns and palms |
| castle | a smoking volcano that sometimes erupts |
| water line | a lake on the horizon |
| shark | a T-rex that eats small dinos |
| fishhook | a giant pterosaur that snatches small dinos |
| whale | a brachiosaurus |
| sea monster | a plesiosaur in the lake |
| dolphins | a bounding raptor pack |
| ducks and swans | a mother and her babies |
| ship | a flock of pterosaurs |
| (new) | a meteor shower |

The big visitors turn up one at a time, in random order.

## Development

`npm test` runs the tests. The artwork is all in `src/sprites.js`: draw creatures facing
right, and the left-facing versions are made for you.

## License

[MIT](LICENSE).

## Disclaimer

This is an unofficial, non-commercial fan project and a parody. It is not affiliated with,
endorsed by or sponsored by Universal Studios, Amblin Entertainment or anyone else involved
with *Jurassic Park* or *Jurassic World*. It contains no artwork, logos, audio or footage
from those films. All trademarks belong to their respective owners.
