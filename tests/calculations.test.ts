// Unit tests for src/lib/calculations.ts: the Concrete, Slab, Footing, Cost and Bags calculators.
//
// Expected values come from an independent exact-decimal reference (a Python script kept outside the repo),
// worked from the formulas the pages state, not from this code. Results are rounded to 2 decimals,
// as calculations.ts does.
//
// These tests record how the calculators behave today. They do not change any formula.
// Known bugs are written as two tests:
//   - "current behaviour" passes and pins today's result, so any change is noticed;
//   - a { todo } test holds the correct value. It is reported as "todo", not as a failure,
//     until an approved fix makes it pass.
//
// Run with: npm test
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calcRectVolumeCuFt, calcCylindricalVolumeCuFt, cuFtToCuYd, cuFtToCuM, applyWaste,
  calcConcrete, calcSlab, calcCost, calcFootingRect, calcFootingCylindrical,
  calcBags, calcBagsFromDimensions, formatNumber, formatCurrency,
} from '../src/lib/calculations.ts';

// Unit conversions the Concrete and Slab pages apply to metric input before calling the library
// (ConcreteCalculator.tsx and SlabCalculator.tsx: length / 0.3048, depth / 2.54).
const M_PER_FT = 0.3048;
const CM_PER_IN = 2.54;
const ft = (metres: number) => metres / M_PER_FT;
const inch = (cm: number) => cm / CM_PER_IN;

const NO_PRICES = { 40: null, 50: null, 60: null, 80: null };
const PAGE_PRICES = { 40: 4.5, 50: 5.0, 60: 5.5, 80: 6.5 }; // BagsCalculator.tsx defaults

// ─────────────────────────────────────────────────────────────────────────────
describe('Shared helpers', () => {
  test('rectangular volume: 10 ft x 10 ft x 4 in = 33.333 cu ft', () => {
    assert.ok(Math.abs(calcRectVolumeCuFt(10, 10, 4) - 100 / 3) < 1e-12);
  });
  test('cylinder volume: 12 in diameter x 48 in deep = pi cu ft', () => {
    assert.ok(Math.abs(calcCylindricalVolumeCuFt(12, 48) - Math.PI) < 1e-12);
  });
  test('27 cu ft = 1 cu yd', () => {
    assert.equal(cuFtToCuYd(27), 1);
  });
  test('cu ft to m3 uses the site constant 0.0283168 (exact value 0.028316846592)', () => {
    assert.equal(cuFtToCuM(1), 0.0283168);
    // difference from the exact factor: under 2 parts per million
    assert.ok(Math.abs(cuFtToCuM(1) / 0.028316846592 - 1) < 2e-6);
  });
  test('waste factor 10% multiplies by 1.1', () => {
    assert.ok(Math.abs(applyWaste(100, 0.1) - 110) < 1e-9);
  });
  test('formatting: 2 decimals and US dollars', () => {
    assert.equal(formatNumber(1234.5), '1,234.50');
    assert.equal(formatNumber(1.236, 1), '1.2');
    assert.equal(formatCurrency(479), '$479.00');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete calculator (homepage) - calcConcrete', () => {
  test('normal: 10 ft x 10 ft x 4 in, 10% waste', () => {
    assert.deepEqual(calcConcrete(10, 10, 4, 0.10), {
      cubicFeet: 33.33, cubicYards: 1.23, cubicMeters: 0.94,
      withWaste: { cubicFeet: 36.67, cubicYards: 1.36, cubicMeters: 1.04 },
      area: 100,
    });
  });
  test('normal: 20 ft x 12 ft x 6 in, 5% waste', () => {
    assert.deepEqual(calcConcrete(20, 12, 6, 0.05), {
      cubicFeet: 120, cubicYards: 4.44, cubicMeters: 3.4,
      withWaste: { cubicFeet: 126, cubicYards: 4.67, cubicMeters: 3.57 },
      area: 240,
    });
  });
  test('decimals: 12.5 ft x 8.25 ft x 3.5 in, 15% waste', () => {
    assert.deepEqual(calcConcrete(12.5, 8.25, 3.5, 0.15), {
      cubicFeet: 30.08, cubicYards: 1.11, cubicMeters: 0.85,
      withWaste: { cubicFeet: 34.59, cubicYards: 1.28, cubicMeters: 0.98 },
      area: 103.13,
    });
  });
  test('every waste option on the page (0, 5, 10, 15%) scales the volume', () => {
    const yd = [0, 0.05, 0.10, 0.15].map((w) => calcConcrete(20, 12, 6, w).withWaste.cubicYards);
    assert.deepEqual(yd, [4.44, 4.67, 4.89, 5.11]);
  });
  test('metric input: 3 m x 3 m x 10 cm, 10% waste (page converts to ft and in first)', () => {
    assert.deepEqual(calcConcrete(ft(3), ft(3), inch(10), 0.10), {
      cubicFeet: 31.78, cubicYards: 1.18, cubicMeters: 0.9,
      withWaste: { cubicFeet: 34.96, cubicYards: 1.29, cubicMeters: 0.99 },
      area: 96.88,
    });
  });
  test('large: 500 ft x 200 ft x 12 in, 0% waste', () => {
    assert.deepEqual(calcConcrete(500, 200, 12, 0), {
      cubicFeet: 100000, cubicYards: 3703.7, cubicMeters: 2831.68,
      withWaste: { cubicFeet: 100000, cubicYards: 3703.7, cubicMeters: 2831.68 },
      area: 100000,
    });
  });
  test('boundary: smallest page inputs (0.1 ft x 0.1 ft x 0.5 in) round to 0.00 volume', () => {
    const r = calcConcrete(0.1, 0.1, 0.5, 0);
    assert.equal(r.cubicFeet, 0);
    assert.equal(r.cubicYards, 0);
    assert.equal(r.area, 0.01);
  });
  test('zero length gives zero volume (the page refuses 0 before calling)', () => {
    const r = calcConcrete(0, 10, 4, 0.10);
    assert.equal(r.cubicFeet, 0);
    assert.equal(r.withWaste.cubicYards, 0);
  });
  test('negative length is not rejected by the library (the page refuses it before calling)', () => {
    assert.equal(calcConcrete(-10, 10, 4, 0.10).cubicYards, -1.23);
  });
  test('missing input (NaN) gives NaN (the page refuses empty fields before calling)', () => {
    assert.ok(Number.isNaN(calcConcrete(NaN, 10, 4, 0.10).cubicYards));
  });
  test('result does not depend on argument order of length and width', () => {
    assert.deepEqual(calcConcrete(12, 30, 5, 0.1), calcConcrete(30, 12, 5, 0.1));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete slab calculator - calcSlab', () => {
  test('normal: 10 ft x 10 ft x 4 in, 3 slabs, 10% waste', () => {
    const r = calcSlab(10, 10, 4, 3, 0.10);
    assert.equal(r.cubicYards, 1.23);
    assert.equal(r.withWaste.cubicYards, 1.36);
    assert.equal(r.totalSlabs, 3);
    assert.equal(r.bags80, 184);
    assert.equal(r.bags60, 245);
  });
  test('one slab: totals equal the single-slab values', () => {
    const r = calcSlab(12, 10, 4, 1, 0.10);
    assert.equal(r.totalCubicYards, r.cubicYards);
    assert.equal(r.totalWithWaste, r.withWaste.cubicYards);
  });
  test('metric input: 6 m x 4 m x 12 cm, 2 slabs, 10% waste', () => {
    const r = calcSlab(ft(6), ft(4), inch(12), 2, 0.10);
    assert.equal(r.bags80, 373);
    assert.equal(r.bags60, 498);
  });
  test('large: 100 ft x 50 ft x 6 in, 10 slabs, 15% waste', () => {
    const r = calcSlab(100, 50, 6, 10, 0.15);
    assert.equal(r.cubicYards, 92.59);
    assert.equal(r.bags80, 47917);
  });

  // The slab page shows volume from its own full-precision sum (SlabCalculator.tsx, `totals`),
  // but its bag counts come from calcSlab, which multiplies per-slab values already rounded
  // to 0.01 cu ft. The two can disagree by a bag, in either direction. See BUG-01.
  test('BUG-01 current behaviour: 4 ft x 4 ft x 3.5 in, 5 slabs, 10% gives 57 x 60 lb bags', () => {
    assert.equal(calcSlab(4, 4, 3.5, 5, 0.10).bags60, 57);
  });
  test('BUG-01 correct value: 58 x 60 lb bags (25.67 cu ft / 0.45)', { todo: 'BUG-01: bags from rounded per-slab volume' }, () => {
    assert.equal(calcSlab(4, 4, 3.5, 5, 0.10).bags60, 58);
  });
  test('BUG-01 current behaviour: 4 ft x 4 ft x 4 in, 25 slabs, 10% gives 327 x 60 lb bags', () => {
    assert.equal(calcSlab(4, 4, 4, 25, 0.10).bags60, 327);
  });
  test('BUG-01 correct value: 326 x 60 lb bags (146.67 cu ft / 0.45)', { todo: 'BUG-01: bags from rounded per-slab volume' }, () => {
    assert.equal(calcSlab(4, 4, 4, 25, 0.10).bags60, 326);
  });

  // totalCubicYards and totalWithWaste are not shown on the slab page (the page uses its own sum),
  // but a chatbot calling calcSlab would read them. See PARITY-01.
  test('PARITY-01: calcSlab total with waste is 4.08 yd3 while the page shows 4.07 yd3', () => {
    const r = calcSlab(10, 10, 4, 3, 0.10);
    assert.equal(r.totalWithWaste, 4.08);
    const pageTotalYd = (10 * 10 * (4 / 12) * 1.10 * 3) / 27; // SlabCalculator.tsx display formula
    assert.equal(formatNumber(pageTotalYd), '4.07');
  });

  test('BUG-03 current behaviour: a negative slab count gives negative totals and bags', () => {
    const r = calcSlab(10, 10, 4, -2, 0.10);
    assert.equal(r.totalWithWaste, -2.72);
    assert.equal(r.bags80, -122);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete footing calculator - calcFootingRect / calcFootingCylindrical', () => {
  test('rectangular: 20 ft long x 24 in wide x 12 in deep, 4 footings, 10% waste', () => {
    assert.deepEqual(calcFootingRect(20, 24, 12, 4, 0.10), {
      volumePerFooting: { cuFt: 40, cuYd: 1.48, cuM: 1.13 },
      totalVolume: { cuFt: 160, cuYd: 5.93, cuM: 4.53 },
      withWaste: { cuFt: 176, cuYd: 6.52, cuM: 4.98 },
      bags40: 587, bags60: 392, bags80: 294,
    });
  });
  test('rectangular decimals: 8.5 ft x 16 in x 10 in, 1 footing, 0% waste', () => {
    assert.deepEqual(calcFootingRect(8.5, 16, 10, 1, 0), {
      volumePerFooting: { cuFt: 9.44, cuYd: 0.35, cuM: 0.27 },
      totalVolume: { cuFt: 9.44, cuYd: 0.35, cuM: 0.27 },
      withWaste: { cuFt: 9.44, cuYd: 0.35, cuM: 0.27 },
      bags40: 32, bags60: 21, bags80: 16,
    });
  });
  test('cylindrical pier: 12 in diameter x 48 in deep, 10 piers, 10% waste', () => {
    assert.deepEqual(calcFootingCylindrical(12, 48, 10, 0.10), {
      volumePerFooting: { cuFt: 3.14, cuYd: 0.12, cuM: 0.09 },
      totalVolume: { cuFt: 31.42, cuYd: 1.16, cuM: 0.89 },
      withWaste: { cuFt: 34.56, cuYd: 1.28, cuM: 0.98 },
      bags40: 116, bags60: 77, bags80: 58,
    });
  });
  test('large: 200 ft x 36 in x 24 in, 20 footings', () => {
    const r = calcFootingRect(200, 36, 24, 20, 0.10);
    assert.equal(r.totalVolume.cuFt, 24000);
    assert.equal(r.withWaste.cuYd, 977.78);
  });
  test('count scales totals linearly', () => {
    const one = calcFootingRect(10, 24, 12, 1, 0);
    const five = calcFootingRect(10, 24, 12, 5, 0);
    assert.equal(five.totalVolume.cuFt, one.totalVolume.cuFt * 5);
  });
  test('zero count gives zero total (the page turns 0 into 1 before calling)', () => {
    assert.equal(calcFootingRect(10, 24, 12, 0, 0.1).totalVolume.cuFt, 0);
  });
  test('BUG-03 current behaviour: a negative footing count gives negative totals and bags', () => {
    const r = calcFootingRect(10, 24, 12, -3, 0.10);
    assert.equal(r.totalVolume.cuFt, -60);
    assert.equal(r.bags80, -110);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete cost calculator - calcCost', () => {
  test('normal: 10 x 10 ft x 4 in, 10% waste, $150/yd3, $75 delivery, $2/sq ft labor', () => {
    assert.deepEqual(calcCost(10, 10, 4, 0.10, 150, 75, 2), {
      cubicYards: 1.23, cubicYardsWithWaste: 1.36, area: 100,
      materialCost: 204, deliveryCost: 75, laborCost: 200, totalCost: 479, costPerSqFt: 4.79,
    });
  });
  test('labor off, no delivery (page defaults): 7.5 x 13.5 ft x 4 in, $150/yd3', () => {
    assert.deepEqual(calcCost(7.5, 13.5, 4, 0.10, 150, 0, 0), {
      cubicYards: 1.25, cubicYardsWithWaste: 1.38, area: 101.25,
      materialCost: 207, deliveryCost: 0, laborCost: 0, totalCost: 207, costPerSqFt: 2.04,
    });
  });
  test('large with decimal prices: 100 x 60 ft x 6 in, 5%, $165.50/yd3, $250, $3.25/sq ft', () => {
    assert.deepEqual(calcCost(100, 60, 6, 0.05, 165.5, 250, 3.25), {
      cubicYards: 111.11, cubicYardsWithWaste: 116.67, area: 6000,
      materialCost: 19308.89, deliveryCost: 250, laborCost: 19500, totalCost: 39058.89, costPerSqFt: 6.51,
    });
  });
  test('material cost = displayed volume (2 decimals) x price', () => {
    // NOTE-01: priced on the rounded 1.38 yd3, not the full 1.375 yd3 ($206.25).
    const r = calcCost(7.5, 13.5, 4, 0.10, 150, 0, 0);
    assert.equal(r.materialCost, Math.round(r.cubicYardsWithWaste * 150 * 100) / 100);
    assert.equal(r.materialCost, 207);
  });
  test('zero area returns cost per sq ft 0 instead of dividing by zero', () => {
    assert.equal(calcCost(0, 10, 4, 0.10, 150, 50, 0).costPerSqFt, 0);
  });
  test('zero price gives delivery and labor only', () => {
    assert.equal(calcCost(10, 10, 4, 0.10, 0, 75, 2).totalCost, 275);
  });
  test('BUG-04 current behaviour: a negative price is accepted and lowers the total', () => {
    assert.equal(calcCost(10, 10, 4, 0.10, -150, 0, 0).totalCost, -204);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Concrete bags calculator - calcBags / calcBagsFromDimensions', () => {
  test('volume mode: 10 cu ft, 10% waste, page default prices', () => {
    const r = calcBags(10, 0.10, PAGE_PRICES);
    assert.equal(r.cubicFeet, 11);
    assert.equal(r.cubicYards, 0.41);
    assert.equal(r.cubicMeters, 0.31);
    assert.deepEqual(r.bags.map((b) => b.bagsNeeded), [37, 30, 25, 19]);
    assert.deepEqual(r.bags.map((b) => b.estimatedCost), [166.5, 150, 137.5, 123.5]);
    assert.equal(r.bestValueIndex, 3); // 80 lb is cheapest
  });
  test('bag yields: 40 lb 0.30, 50 lb 0.375, 60 lb 0.45, 80 lb 0.60 cu ft', () => {
    assert.deepEqual(calcBags(1, 0, NO_PRICES).bags.map((b) => [b.size, b.yieldCuFt]),
      [[40, 0.30], [50, 0.375], [60, 0.45], [80, 0.60]]);
  });
  test('dimensions mode: 10 ft x 10 ft x 4 in, 0% waste', () => {
    const r = calcBagsFromDimensions(10, 10, 4, 0, NO_PRICES);
    assert.equal(r.cubicFeet, 33.33);
    assert.deepEqual(r.bags.map((b) => b.bagsNeeded), [112, 89, 75, 56]);
  });
  test('large: 1000 cu ft, 15% waste', () => {
    assert.deepEqual(calcBags(1000, 0.15, NO_PRICES).bags.map((b) => b.bagsNeeded), [3834, 3067, 2556, 1917]);
  });
  test('no prices: costs are null and best value falls back to 80 lb', () => {
    const r = calcBags(10, 0.1, NO_PRICES);
    assert.ok(r.bags.every((b) => b.estimatedCost === null));
    assert.equal(r.bestValueIndex, 3);
  });
  test('best value follows the lowest total cost', () => {
    const r = calcBags(10, 0.1, { 40: 2, 50: 9, 60: 9, 80: 9 });
    assert.equal(r.bestValueIndex, 0); // 37 x $2 = $74
  });
  test('zero volume needs zero bags', () => {
    assert.deepEqual(calcBags(0, 0.1, NO_PRICES).bags.map((b) => b.bagsNeeded), [0, 0, 0, 0]);
  });

  // Floating-point division: 3.3 / 0.3 = 11.000000000000002 in JavaScript, so Math.ceil adds a bag
  // when the volume is an exact multiple of a bag yield. See BUG-02.
  test('BUG-02 current behaviour: 3 cu ft + 10% (3.3 cu ft) gives 12 x 40 lb bags', () => {
    assert.equal(calcBags(3, 0.10, NO_PRICES).bags[0].bagsNeeded, 12);
  });
  test('BUG-02 correct value: 11 x 40 lb bags (3.3 / 0.30 = 11 exactly)', { todo: 'BUG-02: floating-point overcount' }, () => {
    assert.equal(calcBags(3, 0.10, NO_PRICES).bags[0].bagsNeeded, 11);
  });
  test('BUG-02 current behaviour: 4.2 cu ft, 0% gives 8 x 80 lb bags', () => {
    assert.equal(calcBags(4.2, 0, NO_PRICES).bags[3].bagsNeeded, 8);
  });
  test('BUG-02 correct value: 7 x 80 lb bags (4.2 / 0.60 = 7 exactly)', { todo: 'BUG-02: floating-point overcount' }, () => {
    assert.equal(calcBags(4.2, 0, NO_PRICES).bags[3].bagsNeeded, 7);
  });
  test('BUG-04 current behaviour: a negative bag price can be picked as best value', () => {
    assert.equal(calcBags(10, 0.1, { 40: -1, 50: 5, 60: 5.5, 80: 6.5 }).bestValueIndex, 0);
  });
});
