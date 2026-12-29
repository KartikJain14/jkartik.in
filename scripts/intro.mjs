// Draws the first-visit title card, "Kartik's World", in which the O is a turning globe that ends up as my face.
// Three small one-colour pictures in src/styles/, used as masks by global.css, so the ink comes from the theme.
// Run it by hand after changing a letter: node scripts/intro.mjs
import sharp from 'sharp';
import { MOODS } from '../src/data/face.mjs';

const LETTERS = {
  K: '##...##. ##..##.. ##.##... ####.... ###..... ####.... ##.##... ##..##.. ##...##.',
  A: '..###... .##.##.. ##...##. ##...##. #######. ##...##. ##...##. ##...##. ##...##.',
  R: '######.. ##...##. ##...##. ##...##. ######.. ##.##... ##..##.. ##...##. ##...##.',
  T: '######## ######## ...##... ...##... ...##... ...##... ...##... ...##... ...##...',
  I: '#### .##. .##. .##. .##. .##. .##. .##. ####',
  "'": '##. ##. .#. #.. ... ... ... ... ...',
  S: '.#####.. ##...##. ##...... ###..... .#####.. ....###. .....##. ##...##. .#####..',
  W: '##......##. ##......##. ##......##. ##..##..##. ##..##..##. ##..##..##. ##.####.##. .###..###.. .##....##..',
  L: '##..... ##..... ##..... ##..... ##..... ##..... ##..... ####### #######',
  D: '#####... ##..##.. ##...##. ##...##. ##...##. ##...##. ##...##. ##..##.. #####...',
};
const grid = (rows) => rows.map((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
/** Doubles a drawing and rounds its diagonals (Scale2x), so large letters have the same small pixels as the face. */
const double = (g) => {
  const at = (x, y) => g[y]?.[x] ?? 0, h = g.length, w = g[0].length, o = Array.from({ length: 2 * h }, () => new Array(2 * w).fill(0));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1);
    o[2 * y][2 * x] = c === a && c !== d && a !== b ? a : p; o[2 * y][2 * x + 1] = a === b && a !== c && b !== d ? b : p;
    o[2 * y + 1][2 * x] = d === c && d !== b && c !== a ? c : p; o[2 * y + 1][2 * x + 1] = b === d && b !== a && d !== c ? d : p;
  }
  return o;
};
const word = (text, times) => {
  const parts = [...text].map((c) => { let g = grid(LETTERS[c].split(' ')); for (let i = 0; i < times; i++) g = double(g); return g; });
  return parts[0].map((_, y) => parts.flatMap((g) => g[y]));
};
const save = (g, file) => {
  const h = g.length, w = g[0].length;
  console.log(file, `${w} × ${h}`);
  return sharp(Buffer.from(g.flatMap((r) => r.flatMap((v) => [0, 0, 0, v ? 255 : 0]))), { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, colours: 2, compressionLevel: 9 }).toFile(`src/styles/${file}`);
};

// the world in 36 × 18 squares of 10°, north at the top, from 180° west
const WORLD = `
............#####...................
......######.####..........###......
.#######.##..##.#..##..#############
.....########....##.##############..
......######......####.#########....
......#####......###.######.##.##...
.......##.#.....#######..##.###.....
........##......########.##.#.#.....
..........###....######...#.##......
..........#####....###......#####...
..........#####....####......#.##...
...........###.....###.......#####..
..........###......##........#.###..
..........##.......................#
...........#........................
....................................
####################################
####################################`.trim().split('\n');
const N = 32, FRAMES = 8;
const globe = (turn) => Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, i) => {
  const x = (i + 0.5 - N / 2) / 15.5, y = (j + 0.5 - N / 2) / 15.5, r = Math.hypot(x, y);
  if (r > 1) return 0;
  if (r > 0.92) return 1;
  const lat = Math.asin(-y), lon = Math.atan2(x, Math.sqrt(1 - r * r)) + turn;
  const c = ((Math.floor((lon / Math.PI + 1) * 18) % 36) + 36) % 36, row = Math.min(17, Math.floor((0.5 - lat / Math.PI) * 18));
  return WORLD[row][c] === '#' ? 1 : 0;
}));
// it turns eastwards and stops over India, then it is me
const stop = 78 * Math.PI / 180;
const frames = [...Array.from({ length: FRAMES }, (_, f) => globe(stop - 2 * Math.PI * (FRAMES - 1 - f) / FRAMES)), grid(MOODS.awake[1]), grid(MOODS.blink[1])];

await save(word("KARTIK'S", 1), 'intro-top.png');
await save(word('W', 2).map((r) => r.slice(0, -4)), 'intro-w.png');
await save(word('RLD', 2).map((r) => r.slice(0, -4)), 'intro-rld.png');
await save(frames[0].map((_, y) => frames.flatMap((f) => f[y])), 'intro-o.png');
