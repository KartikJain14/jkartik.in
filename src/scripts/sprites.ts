// The drawings for the dive on /hire/ (scripts/dive.ts) and the tab icon that goes with it (scripts/tab.ts).
// o is light, x is dark. Change a character and the drawing changes everywhere it is used.
import { sprite } from './pixels';

const hull = (blade: string[]) => sprite([
  '..............oooo..........',
  '..............o.............',
  '..............o.............',
  '............ooooo...........',
  '...........oooooooo.........',
  '...........ooxooxoo.........',
  '....o..oooooooooooooooo.....',
  '...ooooooooooooooooooooooo..',
  '...oooooxxoooxxoooxxooooooo.',
  '...ooooxooxoxooxoxooxooooooo',
  '...oooooxxoooxxoooxxooooooo.',
  '...ooooxxxxxxxxxxxxxxxxooo..',
  '....o..oooooooooooooooo.....',
].map((row, y) => (blade[y - 6] ?? '...') + row.slice(3)).join('\n'), true);
/** The submarine with its propeller in two positions. */
export const SUB = [hull(['.o.', '.o.', '.oo', '..o', '.oo', '.o.', '.o.']), hull(['...', '...', '.oo', 'ooo', '.oo', '...', '...'])];

export const WHALE = sprite(`
..............................oo......oo
..............................ooo....ooo
.......oooooooooooo............ooo..ooo.
....ooooooooooooooooooo.........oooooo..
..ooooooooooooooooooooooooo......oooo...
.oooooooooooooooooooooooooooooo.oooo....
ooooxoooooooooooooooooooooooooooooo.....
oooooooooooooooooooooooooooooooooo......
oxxxxxoooooooooooooooooooooooooo........
.oooooxxxxxoooooooooooooooooo...........
..ooooooooooooooooooooooo...............
....ooooooooooooooooo...................
........oooo....oooo....................
.........ooo.....oo.....................`);
export const JELLY = sprite(`
...ooooo...
..ooooooo..
.ooooooooo.
ooooooooooo
ooxooooxooo
ooooooooooo
.o.o.o.o.o.
.o..o.o..o.
..o.o.o.o..
.o..o..o.o.
..o..o.o...
.o...o..o..
.....o.....`);
export const FISH = sprite(`
o...ooo..
oo.ooooo.
.ooooooxo
oo.ooooo.
o...ooo..`);
export const FRY = sprite(`
o.oo.
.oooo
o.oo.`);
export const ANGLER = sprite(`
......ooo......
.....o...o.....
.........oo....
.........oo....
o...ooooo......
oo.ooooooooo...
ooooooooxoooo..
ooooooooooxoxo.
oo.ooooooxoxox.
o...ooooooooo..
.....ooooo.....`);

/** Digits for the depth reading, three dots wide. */
export const DIGITS: Record<string, string> = {
  0: 'ooo o.o o.o o.o ooo', 1: '.o. oo. .o. .o. ooo', 2: 'ooo ..o ooo o.. ooo', 3: 'ooo ..o ooo ..o ooo', 4: 'o.o o.o ooo ..o ..o',
  5: 'ooo o.. ooo ..o ooo', 6: 'ooo o.. ooo o.o ooo', 7: 'ooo ..o ..o ..o ..o', 8: 'ooo o.o ooo o.o ooo', 9: 'ooo o.o ooo ..o ooo',
  '-': '... ... ooo ... ...', m: '... ... ooo ooo o.o',
};
