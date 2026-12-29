// Unit tests for src/lib/concreteInputs.ts: input checks, metric conversion and the
// *FromInput functions that both the calculator pages and a future chatbot call.
// Includes the BUG-03 (counts) and BUG-04 (money values) fixes from Phase 1.5.
// Run with: npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcConcrete, calcSlab, calcFootingRect, calcCost, calcBags, calcCylindricalVolumeCuFt, formatNumber,
} from '../src/lib/calculations.ts';
import { BAG_PRESETS } from '../src/lib/constants.ts';
import {
  lengthToFeet, depthToInches, readDimension, readCount, readMoney, readWaste,
  concreteFromInput, slabFromInput, footingFromInput, costFromInput, bagsFromInput,
  type Outcome, type InputError,
} from '../src/lib/concreteInputs.ts';

const PRICES = { 40: '4.50', 50: '5.00', 60: '5.50', 80: '6.50' }; // sample prices (the page now starts with empty prices)
const NO_PRICES = { 40: '', 50: '', 60: '', 80: '' };

function okResult<T>(o: Outcome<T>): T {
  assert.ok(o.ok, `expected a result, got: ${o.ok ? '' : o.error.message}`);
  return o.result;
}
function errorOf<T>(o: Outcome<T>): InputError {
  assert.ok(!o.ok, 'expected an input error');
  return o.error;
}
const isErr = (x: unknown) => typeof x === 'object' && x !== null && 'message' in x;

// ─────────────────────────────────────────────────────────────────────────────
describe('Unit conversion', () => {
  test('metres to feet uses 0.3048 exactly; feet pass through', () => {
    assert.equal(lengthToFeet(0.3048, 'metric'), 1);
    assert.equal(lengthToFeet(12, 'imperial'), 12);
  });
  test('centimetres to inches uses 2.54 exactly; inches pass through', () => {
    assert.equal(depthToInches(2.54, 'metric'), 1);
    assert.equal(depthToInches(4, 'imperial'), 4);
  });
});

describe('Reading values', () => {
  test('dimension: positive numbers accepted, from text or number', () => {
    assert.equal(readDimension('12.5', 'length', 'Length'), 12.5);
    assert.equal(readDimension(7, 'length', 'Length'), 7);
    assert.equal(readDimension('12abc', 'length', 'Length'), 12); // same as the page's parseFloat
  });
  test('dimension: empty, zero, negative, text and infinite are rejected as "dimension"', () => {
    for (const raw of ['', '0', '-5', 'abc', '1e400', null, undefined, 0, -1, NaN]) {
      const r = readDimension(raw, 'length', 'Length');
      assert.ok(isErr(r), String(raw));
      assert.equal((r as InputError).kind, 'dimension');
    }
  });
  test('count: empty means 1; whole numbers of 1 or more accepted', () => {
    assert.equal(readCount('', 'count', 'Number of slabs'), 1);
    assert.equal(readCount('1', 'count', 'Number of slabs'), 1);
    assert.equal(readCount(' 4 ', 'count', 'Number of slabs'), 4);
    assert.equal(readCount('2.0', 'count', 'Number of slabs'), 2);
    assert.equal(readCount(25, 'count', 'Number of slabs'), 25);
  });
  test('BUG-03 fixed: count 0, negative, decimal or text is rejected with a message', () => {
    for (const raw of ['0', '-2', '2.7', 'abc', 3.5, -1]) {
      const r = readCount(raw, 'count', 'Number of slabs') as InputError;
      assert.ok(isErr(r), String(raw));
      assert.equal(r.kind, 'count');
      assert.equal(r.message, 'Number of slabs must be a whole number of 1 or more.');
    }
  });
  test('money: empty gives the default; 0 is a real value', () => {
    assert.equal(readMoney('', 'price', 'Price', 0), 0);
    assert.equal(readMoney('', 'price40', 'Price', null), null);
    assert.equal(readMoney('0', 'price40', 'Price', null), 0);
    assert.equal(readMoney('165.50', 'price', 'Price', 0), 165.5);
  });
  test('BUG-04 fixed: negative or non-numeric money is rejected with a message', () => {
    for (const raw of ['-150', '-0.01', 'abc', -5]) {
      const r = readMoney(raw, 'price', 'Price per cubic yard', 0) as InputError;
      assert.ok(isErr(r), String(raw));
      assert.equal(r.kind, 'money');
      assert.equal(r.message, 'Price per cubic yard must be 0 or more.');
    }
  });
  test('waste: page options accepted; negative, 100%+ and percent-by-mistake rejected', () => {
    for (const w of [0, 0.05, 0.10, 0.15]) assert.equal(readWaste(w), w);
    for (const w of [-0.1, 1, 10, NaN]) assert.ok(isErr(readWaste(w)), String(w));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete: concreteFromInput', () => {
  test('page text input gives the same result as calcConcrete', () => {
    const r = okResult(concreteFromInput({ length: '10', width: '10', depth: '4', unit: 'imperial', waste: 0.10 }));
    assert.deepEqual(r, calcConcrete(10, 10, 4, 0.10));
    assert.equal(r.withWaste.cubicYards, 1.36);
  });
  test('metric 3 m x 3 m x 10 cm, 10%: 0.90 m3, 0.99 m3 with waste (as before)', () => {
    const r = okResult(concreteFromInput({ length: '3', width: '3', depth: '10', unit: 'metric', waste: 0.10 }));
    assert.equal(r.cubicMeters, 0.9);
    assert.equal(r.withWaste.cubicMeters, 0.99);
    assert.equal(r.cubicYards, 1.18);
  });
  test('chatbot numbers and page text give identical results', () => {
    const page = concreteFromInput({ length: '12.5', width: '8.25', depth: '3.5', unit: 'imperial', waste: 0.15 });
    const bot = concreteFromInput({ length: 12.5, width: 8.25, depth: 3.5, unit: 'imperial', waste: 0.15 });
    assert.deepEqual(bot, page);
  });
  test('invalid dimensions return a "dimension" error (the page shows nothing, as before)', () => {
    for (const bad of [{ length: '' }, { length: '0' }, { length: '-10' }, { depth: '' }]) {
      const e = errorOf(concreteFromInput({ length: '10', width: '10', depth: '4', unit: 'imperial', waste: 0.1, ...bad }));
      assert.equal(e.kind, 'dimension');
    }
  });
});

describe('Slab: slabFromInput', () => {
  test('page text input: 10 x 10 ft x 4 in, 3 slabs, 10%: 4.07 yd3, 184 / 245 bags', () => {
    const r = okResult(slabFromInput({ length: '10', width: '10', thickness: '4', count: '3', unit: 'imperial', waste: 0.10 }));
    assert.equal(formatNumber(r.totals.cubicYards), '4.07');
    assert.equal(r.bags80, 184);
    assert.equal(r.bags60, 245);
  });
  test('metric 6 m x 4 m x 12 cm, 2 slabs, 10%: 6.34 m3, 48 m2, 373 / 498 bags', () => {
    const r = okResult(slabFromInput({ length: '6', width: '4', thickness: '12', count: '2', unit: 'metric', waste: 0.10 }));
    assert.equal(formatNumber(r.totals.cubicMeters), '6.34');
    assert.equal(formatNumber(r.totals.areaSqM), '48.00');
    assert.equal(r.bags80, 373);
    assert.equal(r.bags60, 498);
  });
  test('empty slab count means 1 slab, as before', () => {
    const r = okResult(slabFromInput({ length: '10', width: '10', thickness: '4', count: '', unit: 'imperial', waste: 0.10 }));
    assert.equal(r.totalSlabs, 1);
  });
  test('BUG-03 fixed: slab count -2, 0 or 2.7 gives a message instead of a result', () => {
    for (const count of ['-2', '0', '2.7']) {
      const e = errorOf(slabFromInput({ length: '10', width: '10', thickness: '4', count, unit: 'imperial', waste: 0.10 }));
      assert.equal(e.kind, 'count');
      assert.equal(e.message, 'Number of slabs must be a whole number of 1 or more.');
    }
  });
  test('invalid dimension is reported before an invalid count (page stays silent, as before)', () => {
    const e = errorOf(slabFromInput({ length: '', width: '10', thickness: '4', count: '-2', unit: 'imperial', waste: 0.10 }));
    assert.equal(e.kind, 'dimension');
  });
  test('chatbot numbers and page text give identical results', () => {
    assert.deepEqual(
      slabFromInput({ length: 6, width: 4, thickness: 12, count: 2, unit: 'metric', waste: 0.1 }),
      slabFromInput({ length: '6', width: '4', thickness: '12', count: '2', unit: 'metric', waste: 0.1 }),
    );
  });
});

describe('Footing: footingFromInput', () => {
  test('rectangular page input gives the same result as calcFootingRect', () => {
    const r = okResult(footingFromInput({ shape: 'rectangular', length: '20', width: '24', depth: '12', count: '4', waste: 0.10 }));
    assert.deepEqual(r, calcFootingRect(20, 24, 12, 4, 0.10));
    assert.equal(r.withWaste.cuYd, 6.52);
  });
  test('cylindrical: 12 in x 48 in, 10 piers, 10%: 1.28 yd3, 58 x 80 lb', () => {
    const r = okResult(footingFromInput({ shape: 'cylindrical', diameter: '12', depth: '48', count: '10', waste: 0.10 }));
    assert.equal(r.withWaste.cuYd, 1.28);
    assert.equal(r.bags80, 58);
  });
  test('BUG-03 fixed: footing count -3 gives a message instead of negative results', () => {
    const e = errorOf(footingFromInput({ shape: 'rectangular', length: '10', width: '24', depth: '12', count: '-3', waste: 0.10 }));
    assert.equal(e.kind, 'count');
    assert.equal(e.message, 'Number of footings must be a whole number of 1 or more.');
  });
  test('empty footing count means 1 footing, as before', () => {
    const r = okResult(footingFromInput({ shape: 'rectangular', length: '10', width: '24', depth: '12', count: '', waste: 0 }));
    assert.equal(r.totalVolume.cuFt, 20);
  });
});

describe('Cost: costFromInput', () => {
  const base = { length: '10', width: '10', depth: '4', waste: 0.10, pricePerYard: '150', delivery: '75', laborPerSqFt: '2', laborOn: true };
  test('page input: $204 + $75 + $200 = $479, $4.79 per sq ft (unchanged)', () => {
    const r = okResult(costFromInput(base));
    assert.deepEqual(r, calcCost(10, 10, 4, 0.10, 150, 75, 2));
    assert.equal(r.totalCost, 479);
  });
  test('labor switched off ignores the labor field, even if negative', () => {
    const r = okResult(costFromInput({ ...base, laborOn: false, laborPerSqFt: '-5' }));
    assert.equal(r.laborCost, 0);
    assert.equal(r.totalCost, 279);
  });
  test('empty price and delivery count as $0, as before', () => {
    const r = okResult(costFromInput({ ...base, pricePerYard: '', delivery: '', laborOn: false }));
    assert.equal(r.totalCost, 0);
  });
  test('BUG-04 fixed: negative price, delivery or labor gives a message for that field', () => {
    assert.deepEqual(errorOf(costFromInput({ ...base, pricePerYard: '-150' })),
      { field: 'price', kind: 'money', message: 'Price per cubic yard must be 0 or more.' });
    assert.equal(errorOf(costFromInput({ ...base, delivery: '-5' })).field, 'delivery');
    assert.equal(errorOf(costFromInput({ ...base, laborPerSqFt: '-1' })).field, 'labor');
  });
});

describe('Bags: bagsFromInput', () => {
  test('volume mode with page prices: 10 cu ft + 10%: 37/30/25/19, 80 lb best value', () => {
    const r = okResult(bagsFromInput({ mode: 'volume', volume: '10', waste: 0.10, prices: PRICES }));
    assert.deepEqual(r, calcBags(10, 0.10, { 40: 4.5, 50: 5, 60: 5.5, 80: 6.5 }));
    assert.equal(r.bestValueIndex, 3);
  });
  test('dimensions mode: 10 x 10 ft x 4 in, 0%: 112/89/75/56', () => {
    const r = okResult(bagsFromInput({ mode: 'dimensions', length: '10', width: '10', depth: '4', waste: 0, prices: NO_PRICES }));
    assert.deepEqual(r.bags.map((b) => b.bagsNeeded), [112, 89, 75, 56]);
    assert.ok(r.bags.every((b) => b.estimatedCost === null));
  });
  test('BUG-02 fixed on the page path: 3 cu ft + 10% needs 11 x 40 lb bags', () => {
    const r = okResult(bagsFromInput({ mode: 'volume', volume: '3', waste: 0.10, prices: NO_PRICES }));
    assert.equal(r.bags[0].bagsNeeded, 11);
  });
  test('BUG-04 fixed: a $0 bag price is used (before, it was treated as no price)', () => {
    const r = okResult(bagsFromInput({ mode: 'volume', volume: '10', waste: 0.10, prices: { ...PRICES, 40: '0' } }));
    assert.equal(r.bags[0].estimatedCost, 0);
    assert.equal(r.bestValueIndex, 0);
  });
  test('BUG-04 fixed: a negative bag price gives a message', () => {
    assert.deepEqual(errorOf(bagsFromInput({ mode: 'volume', volume: '10', waste: 0.10, prices: { ...PRICES, 60: '-1' } })),
      { field: 'price60', kind: 'money', message: '60 lb bag price must be 0 or more.' });
  });
  test('invalid volume returns a "dimension" error (page shows nothing, as before)', () => {
    assert.equal(errorOf(bagsFromInput({ mode: 'volume', volume: '0', waste: 0.1, prices: NO_PRICES })).kind, 'dimension');
  });
});

// Concrete Bag Calculator page update (Dec 2026): round holes, cubic-yard volume, round presets.
// Yields and the bag formula are unchanged; these modes only build the volume differently.
describe('Bags: round holes, cubic yards and presets', () => {
  const bagsOf = (o: Outcome<ReturnType<typeof calcBags>>) => okResult(o).bags.map((b) => b.bagsNeeded);
  test('yields are unchanged: 40/50/60/80 lb = 0.30/0.375/0.45/0.60 cu ft; 1 cu yd = 90/72/60/45 bags', () => {
    const r = calcBags(27, 0, {});
    assert.deepEqual(r.bags.map((b) => b.yieldCuFt), [0.30, 0.375, 0.45, 0.60]);
    assert.deepEqual(r.bags.map((b) => b.bagsNeeded), [90, 72, 60, 45]);
  });
  test('round mode = cylinder volume x holes, then the same bag calculation', () => {
    const r = okResult(bagsFromInput({ mode: 'round', diameter: '8', depth: '24', count: '10', waste: 0.10, prices: NO_PRICES }));
    assert.deepEqual(r, calcBags(calcCylindricalVolumeCuFt(8, 24) * 10, 0.10, { 40: null, 50: null, 60: null, 80: null }));
  });
  test('fence post: one 8 in x 24 in hole = 0.70 cu ft -> 3/2/2/2 bags; ten holes 6.98 cu ft -> 12 x 80 lb, 16 x 60 lb', () => {
    assert.equal(okResult(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, waste: 0, prices: NO_PRICES })).cubicFeet, 0.7);
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: 1, waste: 0, prices: NO_PRICES })), [3, 2, 2, 2]);
    const ten = okResult(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: 10, waste: 0, prices: NO_PRICES }));
    assert.equal(ten.cubicFeet, 6.98);
    assert.deepEqual(ten.bags.map((b) => b.bagsNeeded), [24, 19, 16, 12]);
  });
  test('ten fence posts with 10% waste: 13 x 80 lb, 18 x 60 lb (page example)', () => {
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: 10, waste: 0.10, prices: NO_PRICES })), [26, 21, 18, 13]);
  });
  test('four 12 in x 36 in deck footings: 9.42 cu ft -> 16 x 80 lb, 21 x 60 lb; with 10%: 18 and 24', () => {
    const r = okResult(bagsFromInput({ mode: 'round', diameter: 12, depth: 36, count: 4, waste: 0, prices: NO_PRICES }));
    assert.equal(r.cubicFeet, 9.42);
    assert.deepEqual(r.bags.map((b) => b.bagsNeeded), [32, 26, 21, 16]);
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'round', diameter: 12, depth: 36, count: 4, waste: 0.10, prices: NO_PRICES })), [35, 28, 24, 18]);
  });
  test('page examples in dimensions mode: 10x10x4 = 56/75 (62/82 with 10%); 8x8x4 = 36/48 (40/53)', () => {
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'dimensions', length: 10, width: 10, depth: 4, waste: 0, prices: NO_PRICES })).slice(2), [75, 56]);
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'dimensions', length: 10, width: 10, depth: 4, waste: 0.10, prices: NO_PRICES })), [123, 98, 82, 62]);
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'dimensions', length: 8, width: 8, depth: 4, waste: 0, prices: NO_PRICES })).slice(2), [48, 36]);
    assert.deepEqual(bagsOf(bagsFromInput({ mode: 'dimensions', length: 8, width: 8, depth: 4, waste: 0.10, prices: NO_PRICES })).slice(2), [53, 40]);
  });
  test('round mode: empty count means 1 hole', () => {
    assert.deepEqual(
      okResult(bagsFromInput({ mode: 'round', diameter: 12, depth: 36, count: '', waste: 0, prices: NO_PRICES })),
      okResult(bagsFromInput({ mode: 'round', diameter: 12, depth: 36, count: 1, waste: 0, prices: NO_PRICES })));
  });
  test('round mode: a bad number of holes gives a "count" message', () => {
    assert.deepEqual(errorOf(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: '2.5', waste: 0.1, prices: NO_PRICES })),
      { field: 'count', kind: 'count', message: 'Number of holes must be a whole number of 1 or more.' });
    assert.equal(errorOf(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: '0', waste: 0.1, prices: NO_PRICES })).kind, 'count');
  });
  test('round mode: missing or zero diameter/depth gives a "dimension" error', () => {
    assert.equal(errorOf(bagsFromInput({ mode: 'round', diameter: '', depth: 24, waste: 0.1, prices: NO_PRICES })).field, 'diameter');
    assert.equal(errorOf(bagsFromInput({ mode: 'round', diameter: 8, depth: '0', waste: 0.1, prices: NO_PRICES })).field, 'depth');
  });
  test('volume in cubic yards = volume x 27 cu ft: 0.25/0.5/1/2 yd3 -> 12/23/45/90 x 80 lb, 15/30/60/120 x 60 lb', () => {
    const rows = [0.25, 0.5, 1, 2].map((v) => bagsOf(bagsFromInput({ mode: 'volume', volume: v, volumeUnit: 'cuyd', waste: 0, prices: NO_PRICES })));
    assert.deepEqual(rows.map((b) => b[3]), [12, 23, 45, 90]);
    assert.deepEqual(rows.map((b) => b[2]), [15, 30, 60, 120]);
    assert.deepEqual(
      okResult(bagsFromInput({ mode: 'volume', volume: 1, volumeUnit: 'cuyd', waste: 0.1, prices: NO_PRICES })),
      okResult(bagsFromInput({ mode: 'volume', volume: 27, waste: 0.1, prices: NO_PRICES })));
  });
  test('volume without a unit is still cubic feet (chatbot path unchanged)', () => {
    assert.deepEqual(
      okResult(bagsFromInput({ mode: 'volume', volume: 10, waste: 0.1, prices: NO_PRICES })),
      okResult(bagsFromInput({ mode: 'volume', volume: 10, volumeUnit: 'cuft', waste: 0.1, prices: NO_PRICES })));
  });
  test('empty prices: no costs, and "best value" is only shown by the page when a cost exists', () => {
    const r = okResult(bagsFromInput({ mode: 'round', diameter: 8, depth: 24, count: 1, waste: 0.1, prices: NO_PRICES }));
    assert.ok(r.bags.every((b) => b.estimatedCost === null));
  });
  test('presets: fence post, deck footing and mailbox are round holes; patio and sidewalk are slabs', () => {
    const byLabel = Object.fromEntries(BAG_PRESETS.map((p) => [p.label, p]));
    assert.deepEqual(byLabel['Fence Post'], { label: 'Fence Post', shape: 'round', diameter: 8, depth: 24, count: 1 });
    assert.deepEqual(byLabel['Deck Footing'], { label: 'Deck Footing', shape: 'round', diameter: 12, depth: 36, count: 1 });
    assert.deepEqual(byLabel['Mailbox Post'], { label: 'Mailbox Post', shape: 'round', diameter: 8, depth: 18, count: 1 });
    assert.deepEqual(byLabel['Small Patio'], { label: 'Small Patio', shape: 'rect', length: 8, width: 8, depth: 4 });
    assert.deepEqual(byLabel['Sidewalk'], { label: 'Sidewalk', shape: 'rect', length: 10, width: 3, depth: 4 });
  });
  test('round preset vs old square preset: an 8 in round hole needs about 22% less than an 8 in square (0.70 vs 0.89 cu ft)', () => {
    const round = calcCylindricalVolumeCuFt(8, 24);
    const square = (8 / 12) * (8 / 12) * 2;
    assert.ok(Math.abs(round / square - Math.PI / 4) < 1e-12);
  });
});
