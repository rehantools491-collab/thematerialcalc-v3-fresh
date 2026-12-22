// Unit tests for src/lib/materialCalcs.ts.
// Expected values are the test tables of the Phase 2 specification (Revision 3). Those values were
// produced by independent Python scripts (verify_v2.py, verify_v3_rebar.py), not by this code.
// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcAsphalt, calcDirt, calcGravel, calcBrick, calcRebar, areaFt2, ftIn,
  DIRT_MATERIALS, BRICK_SIZES, M_PER_FT, CM_PER_IN, MM_PER_IN, packFirstFitDecreasing,
} from '../src/lib/materialCalcs.ts';

const r2 = (x: number) => Math.round(x * 100) / 100;
const r1 = (x: number) => Math.round(x * 10) / 10;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const m = (metres: number) => metres / M_PER_FT;

// ---------------- Asphalt ----------------
test('A1 normal: 50 × 12 ft, 3 in', () => {
  const r = calcAsphalt({ areaFt2: 600, thicknessIn: 3 });
  assert.equal(r2(r.volumeFt3), 150);
  assert.equal(r2(r.netYd3), 5.56);
  assert.equal(r2(r.tonsNet), 10.88);
  assert.equal(r2(r.tonsOrder), 11.96);
  assert.equal(r2(r.tonnesOrder), 10.85);
  assert.equal(r.suggested, 12);
});
test('A2 no waste: 1,000 ft², 2 in', () => {
  const r = calcAsphalt({ areaFt2: 1000, thicknessIn: 2, waste: 0 });
  assert.equal(r2(r.volumeFt3), 166.67);
  assert.equal(r2(r.netYd3), 6.17);
  assert.equal(r2(r.tonsOrder), 12.08);
  assert.equal(r.suggested, 12.5);
});
test('A3 cost: two labeled costs', () => {
  const r = calcAsphalt({ areaFt2: 400, thicknessIn: 4, price: 100 });
  assert.equal(r2(r.tonsNet), 9.67);
  assert.equal(r2(r.tonsOrder), 10.63);
  assert.equal(r.suggested, 11);
  assert.equal(r2(r.costSuggested!), 1100);
  assert.equal(r2(r.costCalculated!), 1063.33);
});
test('A4 metric: 10 × 5 m, 7.5 cm', () => {
  const r = calcAsphalt({ areaFt2: m(10) * m(5), thicknessIn: 7.5 / CM_PER_IN, metric: true });
  assert.equal(r2(r.netM3), 3.75);
  assert.equal(r2(r.tonsOrder), 10.56);
  assert.equal(r2(r.tonnesOrder), 9.58);
  assert.equal(r.suggested, 10);
});
test('A5 minimum: 1 ft², 1 in → 0.5 ton + small-job flag', () => {
  const r = calcAsphalt({ areaFt2: 1, thicknessIn: 1 });
  assert.equal(r2(r.volumeFt3), 0.08);
  assert.equal(r2(r.tonsNet), 0.01);
  assert.equal(r.suggested, 0.5);
  assert.equal(r.smallJob, true);
});
test('A6 large: 1 acre, 2 in', () => {
  const r = calcAsphalt({ areaFt2: 43560, thicknessIn: 2 });
  assert.equal(r2(r.volumeFt3), 7260);
  assert.equal(r2(r.tonsNet), 526.35);
  assert.equal(r2(r.tonsOrder), 578.99);
  assert.equal(r.suggested, 579);
});
test('A10 coverage at 3 in', () => {
  assert.equal(r2(calcAsphalt({ areaFt2: 100, thicknessIn: 3 }).coverageFt2PerTon), 55.17);
});
test('A11 metric cost', () => {
  const r = calcAsphalt({ areaFt2: m(10) * m(5), thicknessIn: 7.5 / CM_PER_IN, metric: true, price: 110 });
  assert.equal(r2(r.costSuggested!), 1100);
  assert.equal(r2(r.costCalculated!), 1053.91);
});

// ---------------- Dirt ----------------
const fill = DIRT_MATERIALS.fill;
const dirt = (areaFt2: number, depthFt: number, mat = fill, extra: Partial<Parameters<typeof calcDirt>[0]> = {}) =>
  calcDirt({ areaFt2, depthFt, density: mat.density!, compaction: mat.compaction, ...extra });
test('D1 normal', () => {
  const r = dirt(200, 0.5);
  assert.deepEqual([r2(r.inPlaceYd3), r2(r.orderYd3), r2(r.tons), r.trucks], [3.7, 5.09, 5.23, 1]);
});
test('D2 topsoil', () => {
  const r = dirt(600, 4 / 12, DIRT_MATERIALS.topsoil);
  assert.deepEqual([r2(r.inPlaceYd3), r2(r.orderYd3), r2(r.tons), r.trucks], [7.41, 8.15, 8.58, 1]);
});
test('D3 clay dry, no waste', () => {
  const r = dirt(100, 1, DIRT_MATERIALS.clayDry, { waste: 0 });
  assert.deepEqual([r2(r.inPlaceYd3), r2(r.orderYd3), r2(r.tons)], [3.7, 4.63, 6.25]);
});
test('D4 metric', () => {
  const r = dirt(m(6) * m(4), m(0.3));
  assert.deepEqual([r2(r.inPlaceM3), r2(r.orderM3), r2(r.orderYd3), r2(r.tonnes), r2(r.tons), r.trucks], [7.2, 9.9, 12.95, 12.05, 13.29, 2]);
});
test('D5 large + truck size', () => {
  const r = dirt(5000, 2, fill, { truckYd3: 12 });
  assert.deepEqual([r2(r.inPlaceYd3), r2(r.orderYd3), r2(r.tons), r.trucks], [370.37, 509.26, 522.5, 43]);
});
test('D6 circle', () => {
  const r = dirt(areaFt2('circle', { diameter: 3 }), 4);
  assert.deepEqual([r2(r.inPlaceYd3), r2(r.orderYd3), r2(r.tons)], [1.05, 1.44, 1.48]);
});
test('D7 worked example', () => {
  const r = dirt(600, 1);
  assert.deepEqual([r2(r.orderYd3), r2(r.tons), r.trucks], [30.56, 31.35, 4]);
});
test('D10 material switch to topsoil', () => {
  const r = dirt(200, 0.5, DIRT_MATERIALS.topsoil);
  assert.deepEqual([r2(r.orderYd3), r2(r.tons)], [4.07, 4.29]);
});
test('D11 cost', () => {
  assert.equal(r2(dirt(600, 1, fill, { price: 30, priceUnit: 'yd3' }).cost!), 916.67);
  assert.equal(r2(dirt(600, 1, fill, { price: 20, priceUnit: 'ton' }).cost!), 627);
});
test('D12 compaction override 0%', () => {
  const r = dirt(600, 1, fill, { compaction: 0 });
  assert.deepEqual([r2(r.orderYd3), r2(r.tons), r.trucks], [24.44, 25.08, 3]);
});

// ---------------- Gravel ----------------
const g = (area: number, d: number, extra: Partial<Parameters<typeof calcGravel>[0]> = {}) => calcGravel({ areaFt2: area, depthIn: d, density: 105, ...extra });
test('G1 normal', () => {
  const r = g(400, 4);
  assert.deepEqual([r2(r.netYd3), r2(r.orderYd3), r2(r.orderM3), r2(r.tons), r2(r.tonnes), r.bags], [4.94, 5.43, 4.15, 7.7, 6.99, 294]);
});
test('G2 compacted base', () => {
  const r = g(400, 6, { density: 140 });
  assert.deepEqual([r2(r.netYd3), r2(r.orderYd3), r2(r.tons), r.bags], [7.41, 8.15, 15.4, 440]);
});
test('G3 small', () => {
  const r = g(32, 2);
  assert.deepEqual([r2(r.netYd3), r2(r.orderYd3), r2(r.tons), r.bags], [0.2, 0.22, 0.31, 12]);
});
test('G4 metric', () => {
  const r = g(m(10) * m(3), 10 / CM_PER_IN);
  assert.deepEqual([r2(r.netM3), r2(r.orderM3), r2(r.orderYd3), r2(r.tonnes), r2(r.tons), r.bags], [3, 3.3, 4.32, 5.55, 6.12, 234]);
});
test('G5 exact yard, no waste', () => {
  const r = g(81, 4, { waste: 0 });
  assert.deepEqual([r2(r.orderYd3), r2(r.tons), r.bags], [1, 1.42, 54]);
});
test('G6 circle', () => {
  const r = g(areaFt2('circle', { diameter: 10 }), 3);
  assert.deepEqual([r2(r.netYd3), r2(r.orderYd3), r2(r.orderM3), r2(r.tons), r.bags], [0.73, 0.8, 0.61, 1.13, 44]);
});
test('G7 FAQ check', () => {
  const r = g(600, 4, { density: 140, waste: 0 });
  assert.deepEqual([r2(r.orderYd3), r2(r.tons)], [7.41, 14]);
});
test('G10 cost', () => {
  assert.equal(r2(g(400, 4, { price: 45, priceUnit: 'yd3' }).cost!), 244.44);
  assert.equal(r2(g(400, 4, { price: 6, priceUnit: 'bag' }).cost!), 1764);
});

// ---------------- Brick ----------------
const B = BRICK_SIZES;
const brick = (gross: number, open: number, s: { L: number; H: number; D: number; joint: number }, extra = {}) =>
  calcBrick({ grossFt2: gross, openingsFt2: open, L: s.L, H: s.H, D: s.D, joint: s.joint, ...extra });
const ok = <T extends { ok: boolean }>(r: T) => { assert.equal(r.ok, true); return r as Extract<T, { ok: true }>; };
test('B1 modular with openings', () => {
  const r = ok(brick(240, 45, B.modular));
  assert.deepEqual([r2(r.netFt2), r3(r.bricksPerFt2), r1(r.netBricks), r.bricksToBuy, r2(r.mortarFt3), r3(r.mortarM3), r.bags], [195, 6.857, 1337.1, 1404, 12.94, 0.366, 42]);
});
test('B2 modular, no openings', () => {
  const r = ok(brick(80, 0, B.modular));
  assert.deepEqual([r1(r.netBricks), r.bricksToBuy, r2(r.mortarFt3), r.bags], [548.6, 576, 5.31, 18]);
});
test('B3 Norman', () => {
  const r = ok(brick(120, 0, B.norman));
  assert.deepEqual([r3(r.bricksPerFt2), r1(r.netBricks), r.bricksToBuy, r2(r.mortarFt3), r.bags], [4.571, 548.6, 576, 7.38, 24]);
});
test('B4 UK metric', () => {
  const r = ok(brick(m(5) * m(2), 0, B.uk));
  assert.deepEqual([r2(r.bricksPerM2), r1(r.netBricks), r.bricksToBuy, r3(r.mortarM3), r2(r.mortarFt3), r.bags], [59.26, 592.6, 623, 0.211, 7.46, 25]);
});
test('B5 standard (reference size)', () => {
  const r = ok(brick(48, 0, B.standard));
  assert.deepEqual([r3(r.bricksPerFt2), r1(r.netBricks), r.bricksToBuy, r2(r.mortarFt3), r.bags], [6.55, 314.4, 331, 3.15, 11]);
});
test('B6 BIA mortar check', () => {
  const r = ok(brick(1000 / (144 / (8 * 2.625)), 0, B.modular, { mortarWaste: 0 }));
  assert.equal(r2(r.mortarFt3), 8.06);
  assert.equal(r.bags, 27);
});
test('B7 openings larger than wall', () => {
  assert.deepEqual(brick(80, 90, B.modular), { ok: false, error: 'openings' });
});
test('B9 cost', () => {
  const r = ok(brick(80, 0, B.modular, { pricePerBrick: 0.8, pricePerBag: 12 }));
  assert.equal(r2(r.cost!), 676.8);
});
test('B10 reference size scales to exactly 1', () => {
  const r = ok(brick(1000 / (144 / (8.375 * 2.625)), 0, B.standard, { mortarWaste: 0 }));
  assert.equal(r2(r.bagUnits), 27.03);
  assert.equal(r.bags, 28);
});

// ---------------- Rebar ----------------
type RI = Parameters<typeof calcRebar>[0];
const rebar = (o: Partial<RI>) => calcRebar({ lengthFt: 10, widthFt: 10, spacingIn: 12, clearanceIn: 3, size: 4, stockFt: 20, lapIn: 0, ...o });
const R = (o: Partial<RI>) => ok(rebar(o));
test('R1 identical lengths both directions → 11 bars', () => {
  const r = R({});
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r2(r.alongLength.actualSpacingIn)], [11, 11, 11.35]);
  assert.deepEqual(r.cutList, [{ lengthIn: 114, count: 22 }]);
  assert.deepEqual([r1(r.inPlaceFt), r1(r.inPlaceLb), r.barsToBuy, r1(r.buyFt), r1(r.buyLb), r1(r.offcutFt)], [209, 139.6, 11, 220, 147, 11]);
});
test('R2 worked example', () => {
  const r = R({ lengthFt: 20, widthFt: 20, spacingIn: 18 });
  assert.deepEqual([r.alongLength.count, r2(r.alongLength.actualSpacingIn), r1(r.inPlaceFt), r1(r.inPlaceLb), r.barsToBuy, r1(r.buyLb), r1(r.offcutFt)], [14, 17.96, 546, 364.7, 28, 374.1, 14]);
});
test('R3 splices, mixed lengths', () => {
  const r = R({ lengthFt: 24, widthFt: 30, spacingIn: 12, lapIn: 24 });
  assert.deepEqual([r.alongLength.count, r.alongLength.piecesPerRun, r.alongLength.finalPieceIn, r.alongWidth.count, r.alongWidth.finalPieceIn], [31, 2, 66, 25, 138]);
  assert.deepEqual(r.cutList, [{ lengthIn: 240, count: 56 }, { lengthIn: 138, count: 25 }, { lengthIn: 66, count: 31 }]);
  assert.deepEqual([r1(r.inPlaceFt), r1(r.inPlaceLb), r.barsToBuy, r1(r.buyLb), r1(r.offcutFt)], [1578, 1054.1, 83, 1108.9, 82]);
});
test('R4 #3 bars', () => {
  const r = R({ lengthFt: 12, widthFt: 12, spacingIn: 16, size: 3 });
  assert.deepEqual([r.alongLength.count, r2(r.alongLength.actualSpacingIn), r1(r.inPlaceFt), r1(r.inPlaceLb), r.barsToBuy, r1(r.buyLb)], [10, 15.29, 230, 86.5, 20, 150.4]);
});
test('R5 metric', () => {
  const r = R({ lengthFt: m(6), widthFt: m(4), spacingIn: 300 / MM_PER_IN, clearanceIn: 75 / MM_PER_IN, size: 5 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count], [14, 21]);
  assert.equal(r3((r.alongLength.cutIn / 12) * M_PER_FT), 5.85);
  assert.equal(Math.round(r.alongLength.actualSpacingIn * MM_PER_IN), 295);
  assert.equal(Math.round(r.alongWidth.actualSpacingIn * MM_PER_IN), 292);
  assert.deepEqual([r1(r.inPlaceFt * M_PER_FT), r1(r.inPlaceLb * 0.45359237), r.barsToBuy, r1(r.buyLb * 0.45359237)], [162.8, 252.6, 35, 331.2]);
});
test('R6 waste applied after packing', () => {
  const r = R({ lengthFt: 10, widthFt: 12, waste: 0.05 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r.requiredBars, r.barsToBuy, r1(r.inPlaceLb), r1(r.buyLb)], [13, 11, 18, 19, 167, 253.8]);
});
test('R7 narrow slab → 1 bar', () => {
  const r = R({ lengthFt: 4, widthFt: 4, spacingIn: 48 });
  assert.deepEqual([r.alongLength.count, r.alongLength.onlyEdgeBars, r2(r.alongLength.actualSpacingIn), r.barsToBuy, r1(r.buyLb), r1(r.offcutFt)], [2, true, 41.5, 1, 13.4, 6]);
});
test('R8 long runs, lap 0 → warning', () => {
  const r = R({ lengthFt: 30, widthFt: 30 });
  assert.deepEqual([r.alongLength.count, r.alongLength.piecesPerRun, r1(r.inPlaceFt), r1(r.inPlaceLb), r.barsToBuy, r1(r.buyLb), r.lapWarning], [31, 2, 1829, 1221.8, 93, 1242.5, true]);
});
test('R9 lap ≥ stock', () => {
  assert.deepEqual(rebar({ lengthFt: 30, widthFt: 30, lapIn: 240 }), { ok: false, error: 'lap' });
});
test('R10 different lengths, none fit together', () => {
  const r = R({ lengthFt: 15, widthFt: 11, spacingIn: 10 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r2(r.alongLength.actualSpacingIn), r.barsToBuy, r1(r.inPlaceLb), r1(r.buyLb)], [14, 19, 9.65, 33, 268.9, 440.9]);
});
test('R11 #5, 2 in clearance', () => {
  const r = R({ lengthFt: 13, widthFt: 8.5, spacingIn: 14, size: 5, clearanceIn: 2 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r.barsToBuy, r1(r.inPlaceLb), r1(r.buyLb)], [8, 12, 14, 207.9, 292]);
});
test('R12 clearance too large', () => {
  assert.deepEqual(rebar({ lengthFt: 1, widthFt: 1, clearanceIn: 6 }), { ok: false, error: 'clearance' });
});
test('R13 long runs, mixed finals', () => {
  const r = R({ lengthFt: 40, widthFt: 24, spacingIn: 16, lapIn: 30 });
  assert.deepEqual([r.alongLength.piecesPerRun, r.alongLength.finalPieceIn, r.alongWidth.finalPieceIn, r.barsToBuy, r1(r.inPlaceFt), r1(r.inPlaceLb), r1(r.buyLb), r1(r.offcutFt)], [3, 54, 72, 84, 1651.5, 1103.2, 1122.2, 28.5]);
});
test('R14 cost', () => {
  const r = R({ lengthFt: 20, widthFt: 20, spacingIn: 18, priceBar: 12, priceLb: 0.9 });
  assert.equal(r2(r.costBar!), 336);
  assert.equal(r2(r.costLb!), 336.67);
});
test('R16 different lengths that fit together (exact 20 ft)', () => {
  const r = R({ lengthFt: 13, widthFt: 8 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r.barsToBuy, r1(r.inPlaceLb), r1(r.buyLb), r1(r.offcutFt)], [9, 14, 12, 145.3, 160.3, 22.5]);
  assert.deepEqual(r.patterns, [{ bars: 9, pieces: [150, 90] }, { bars: 2, pieces: [90, 90] }, { bars: 1, pieces: [90] }]);
});
test('R17 different lengths over half a bar', () => {
  const r = R({ lengthFt: 12, widthFt: 11 });
  assert.deepEqual([r.alongLength.count, r.alongWidth.count, r.barsToBuy, r1(r.inPlaceLb), r1(r.buyLb)], [12, 13, 25, 183.4, 334]);
});
test('R18 waste applied last', () => {
  const r = R({ waste: 0.1 });
  assert.deepEqual([r.requiredBars, r.barsToBuy, r1(r.buyLb), r1(r.offcutFt)], [11, 13, 173.7, 51]);
});
test('R19 cost, identical lengths', () => {
  assert.equal(r2(R({ priceBar: 12 }).costBar!), 132);
});
test('Rebar: actual spacing never exceeds entered spacing', () => {
  for (const [L, W, s] of [[10, 10, 12], [15, 11, 10], [13, 8.5, 14], [37.3, 21.9, 7], [100, 3, 2]]) {
    const r = R({ lengthFt: L, widthFt: W, spacingIn: s });
    assert.ok(r.alongLength.actualSpacingIn <= s + 1e-9 && r.alongWidth.actualSpacingIn <= s + 1e-9);
  }
});
test('First-fit decreasing never exceeds the piece count and respects capacity', () => {
  const bars = packFirstFitDecreasing([150, 90, 150, 90, 90, 90, 90], 240);
  assert.equal(bars.length, 4);
  for (const b of bars) assert.ok(b.reduce((s, x) => s + x, 0) <= 240.001);
});

// ---------------- Helpers ----------------
test('ftIn labels', () => {
  assert.equal(ftIn(114), '9 ft 6 in');
  assert.equal(ftIn(240), '20 ft');
  assert.equal(ftIn(152), '12 ft 8 in');
  assert.equal(ftIn(42), '3 ft 6 in');
});
test('Unit round trip is lossless for metric inputs', () => {
  for (const v of [6, 4, 0.3, 12.345]) assert.equal(r3((v / M_PER_FT) * M_PER_FT), v);
  assert.equal(r3((10 / CM_PER_IN) * CM_PER_IN), 10);
});
