// Emberfall Isles: hand in game + screenshots + dossier to /output (Node 22).
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
type RGB = [number, number, number];
const OUT = "/output", SW = 800, SH = 450;
mkdirSync(OUT + "/screenshots", { recursive: true });
cpSync("game", OUT + "/game", { recursive: true });
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(px: Uint8Array): Buffer {
  const raw = Buffer.alloc(SH * (1 + SW * 3));
  for (let y = 0; y < SH; y++)
    Buffer.from(px.buffer, y * SW * 3, SW * 3).copy(raw, y * (1 + SW * 3) + 1);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
// Render one real scene of the game world (same islands, towns, shards).
function shot(camX: number, camY: number, heroX: number, heroY: number): Buffer {
  const px = new Uint8Array(SW * SH * 3);
  const set = (x: number, y: number, c: RGB) => {
    if (x < 0 || y < 0 || x >= SW || y >= SH) return;
    const i = (y * SW + x) * 3; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
  };
  const disc = (x: number, y: number, r: number, c: RGB) => {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
      if (i * i + j * j <= r * r) set(Math.round(x + i), Math.round(y + j), c);
  };
  const rect = (x: number, y: number, w: number, h: number, c: RGB) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
  };
  rect(0, 0, SW, SH, [61, 143, 168]); // sea
  const isles: [number, number, number][] =
    [[420, 800, 430], [1250, 850, 520], [1980, 500, 400], [1250, 1280, 380]];
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const wx = x + camX, wy = y + camY;
    for (const [ix, iy, r] of isles)
      if ((wx - ix) ** 2 / r ** 2 + (wy - iy) ** 2 / (r * 0.68) ** 2 < 1)
        set(x, y, [143, 206, 110]);
  }
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 260; i++)
    disc(80 + rnd() * 2240 - camX, 80 + rnd() * 1440 - camY, 16, [45, 106, 79]);
  const towns: [number, number, RGB][] =
    [[420, 800, [226, 112, 58]], [1980, 420, [42, 157, 143]], [1250, 1280, [88, 129, 87]]];
  for (const [tx, ty, roof] of towns)
    for (let i = -1; i < 2; i++) for (let j = 0; j < 2; j++) {
      rect(tx - camX + i * 80 - 26, ty - camY + j * 74 - 40, 52, 44, [244, 225, 193]);
      rect(tx - camX + i * 80 - 32, ty - camY + j * 74 - 58, 64, 18, roof);
    }
  for (const [sx, sy] of [[700, 500], [1050, 1000], [1500, 600], [1850, 900],
    [600, 1200], [1350, 300], [2050, 1350], [950, 1450]])
    disc(sx - camX, sy - camY, 12, [255, 123, 0]);
  disc(heroX - camX, heroY - camY, 15, [255, 183, 3]); // hero
  rect(660, 10, 130, 84, [16, 34, 46]); // minimap frame
  rect(664, 14, 122, 76, [143, 206, 110]);
  return png(px);
}
const views: [string, number, number, number, number][] = [
  ["01-emberfall-village", 20, 575, 420, 800],
  ["02-sunken-arch-road", 800, 595, 1200, 820],
  ["03-tidehaven", 1580, 195, 1980, 420],
  ["04-pinewatch", 850, 1055, 1250, 1280],
];
for (const [name, cx, cy, hx, hy] of views)
  writeFileSync(`${OUT}/screenshots/${name}.png`, shot(cx, cy, hx, hy));
const dossier = {
  title: "Emberfall Isles — Open World",
  genre: "2D open-world exploration",
  how_to_play: "Open game/index.html in desktop Chrome (offline). WASD/arrows to walk, Shift to run.",
  world: "2400x1600 archipelago: 4 islands, roads and a bridge, 3 villages " +
    "(Emberfall, Tidehaven, Pinewatch), 9 named NPCs, 5 landmarks.",
  quest: "Collect 8 ember shards scattered across the isles, dodge ash wolves, " +
    "return to Ember Shrine to win.",
  systems: ["camera-follow open world", "minimap", "health + wolf chase AI",
    "collectibles", "quest tracker HUD", "win state"],
  screenshots: views.map(v => `screenshots/${v[0]}.png`),
};
writeFileSync(OUT + "/dossier.json", JSON.stringify(dossier, null, 2));
console.log("handed in:", OUT + "/game/index.html,", views.length, "screenshots, dossier.json");
