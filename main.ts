// Fastest Top-10 Word Frequency Sprint — byte-scan hash table, no per-token
// string allocation. Words are counted in an open-addressing table keyed by
// (hash, length) with a full byte comparison on every hash hit, so hash
// collisions (including the constructor word and 3,000-letter words) can
// never merge distinct words. Counts are Int32, so counts past 65,535 hold.
import fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir).find((f) => f.endsWith('.in')) || fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const n = buf.length;

let cap = 1024;
while (cap < 65536 && cap * 4 < n) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let hashes = new Int32Array(cap);
let slots = new Int32Array(cap);
let distinct = 0;

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const s = i;
  let h = 0;
  while (i < n) {
    c = buf[i];
    if (c < 97 || c > 122) break;
    h = ((h << 5) - h + c) | 0;
    i++;
  }
  const len = i - s;
  let idx = (h ^ (h >>> 16)) & mask;
  for (;;) {
    const st = starts[idx];
    if (st === -1) {
      starts[idx] = s; lens[idx] = len; counts[idx] = 1; hashes[idx] = h;
      slots[distinct++] = idx;
      if (distinct * 10 > cap * 7) {
        const oS = starts, oL = lens, oC = counts, oH = hashes, oSlots = slots, oD = distinct;
        cap <<= 1; mask = cap - 1;
        starts = new Int32Array(cap).fill(-1);
        lens = new Int32Array(cap); counts = new Int32Array(cap);
        hashes = new Int32Array(cap); slots = new Int32Array(cap);
        distinct = 0;
        for (let k = 0; k < oD; k++) {
          const oi = oSlots[k], hh = oH[oi];
          let ni = (hh ^ (hh >>> 16)) & mask;
          while (starts[ni] !== -1) ni = (ni + 1) & mask;
          starts[ni] = oS[oi]; lens[ni] = oL[oi]; counts[ni] = oC[oi]; hashes[ni] = hh;
          slots[distinct++] = ni;
        }
      }
      break;
    }
    if (hashes[idx] === h && lens[idx] === len) {
      let eq = true;
      if (len <= 16) {
        for (let k = 0; k < len; k++) if (buf[st + k] !== buf[s + k]) { eq = false; break; }
      } else {
        eq = buf.compare(buf, s, s + len, st, st + len) === 0;
      }
      if (eq) { counts[idx]++; break; }
    }
    idx = (idx + 1) & mask;
  }
}

function lexCmp(a, b) {
  const la = lens[a], lb = lens[b], sa = starts[a], sb = starts[b];
  const m = la < lb ? la : lb;
  if (m > 16) {
    const r = buf.compare(buf, sb, sb + m, sa, sa + m);
    if (r !== 0) return r;
  } else {
    for (let k = 0; k < m; k++) {
      const d = buf[sa + k] - buf[sb + k];
      if (d) return d;
    }
  }
  return la - lb;
}

const top = [];
for (let k = 0; k < distinct; k++) {
  const idx = slots[k], cnt = counts[idx];
  if (top.length === 10) {
    const worst = top[9], wc = counts[worst];
    if (cnt < wc) continue;
    if (cnt === wc && lexCmp(idx, worst) >= 0) continue;
  }
  let pos = top.length;
  while (pos > 0) {
    const o = top[pos - 1], oc = counts[o];
    if (cnt > oc || (cnt === oc && lexCmp(idx, o) < 0)) pos--;
    else break;
  }
  top.splice(pos, 0, idx);
  if (top.length > 10) top.length = 10;
}

let out = '';
for (const idx of top) {
  out += buf.toString('latin1', starts[idx], starts[idx] + lens[idx]) + ' ' + counts[idx] + '\n';
}
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), out);
