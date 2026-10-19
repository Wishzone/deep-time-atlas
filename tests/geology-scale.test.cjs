const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { bands } = require('../dist/geology-scale.js');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dist/data.js'), 'utf8'), context);
const eons = context.window.DEEP_TIME_DATA.eons;
const DOMAIN = 13.8e9;
const snapshot = JSON.stringify(eons);

function names(view, width = 900) {
  return bands(eons, view, width).map(band => band.name);
}

function assertCoverage(view, width = 900) {
  const result = bands(eons, view, width);
  const old = Math.min(DOMAIN, view.old);
  const young = Math.max(0, view.young);
  if (old <= young) { assert.deepEqual(result, []); return result; }
  assert.ok(result.length);
  let cursor = old;
  for (const band of result) {
    assert.equal(Math.min(band.old, view.old), cursor, 'No overlaps or gaps before ' + band.name);
    assert.ok(band.old > band.young);
    assert.ok(band.old <= DOMAIN && band.young >= 0);
    assert.ok(['cosmos', 'eon', 'era', 'period', 'epoch'].includes(band.level));
    assert.ok(/^#[0-9a-f]{6}$/i.test(band.color));
    cursor = Math.max(band.young, view.young);
  }
  assert.equal(cursor, young);
  return result;
}

test('full universe is covered, including time before the formal Hadean boundary', () => {
  const result = assertCoverage({ old: DOMAIN, young: 0 });
  assert.equal(result[0].young, 4567e6);
  assert.deepEqual(result.map(b => b.name), ['冥古宙之前', '冥古宙', '太古宙', '元古宙', '显生宙']);
});

test('Snowball Earth windows show Cryogenian and its exact neighboring boundaries', () => {
  assert.deepEqual(names({ old: 717e6, young: 635e6 }), ['成冰纪']);
  assert.deepEqual(names({ old: 750e6, young: 550e6 }), ['拉伸纪', '成冰纪', '埃迪卡拉纪']);
  const cross = assertCoverage({ old: 650e6, young: 620e6 });
  assert.deepEqual(cross.map(b => b.name), ['成冰纪', '埃迪卡拉纪']);
  assert.equal(cross[0].old, 720e6, 'Selection must retain the true start, leaving clipping to the renderer.');
  assert.equal(cross[0].young, 635e6);
  assert.equal(cross[1].old, 635e6);
});

test('Archean eras and Proterozoic periods become visible as available scale increases', () => {
  assert.deepEqual(names({ old: 4031e6, young: 2500e6 }), ['始太古代', '古太古代', '中太古代', '新太古代']);
  const broad = names({ old: 2500e6, young: 538.8e6 }, 300);
  assert.deepEqual(broad, ['古元古代', '中元古代', '新元古代']);
  const narrow = names({ old: 2500e6, young: 1600e6 }, 900);
  assert.deepEqual(narrow, ['成铁纪', '层侵纪', '造山纪', '固结纪']);
  assert.deepEqual(names({ old: 1600e6, young: 1000e6 }), ['盖层纪', '延展纪', '狭带纪']);
});

test('the display depends on pixel width as well as years', () => {
  const view = { old: 538.8e6, young: 0 };
  assert.deepEqual(names(view, 180), ['显生宙']);
  assert.deepEqual(names(view, 300), ['古生代', '中生代', '新生代']);
  const detailed = names(view, 1800);
  assert.ok(detailed.includes('寒武纪') && detailed.includes('白垩纪'));
  assertCoverage(view, 1800);
});

test('windows crossing eons refine each side independently and keep real dates', () => {
  const cases = [
    [{ old: 4050e6, young: 4000e6 }, ['冥古宙', '始太古代']],
    [{ old: 2550e6, young: 2450e6 }, ['新太古代', '成铁纪']],
    [{ old: 560e6, young: 520e6 }, ['埃迪卡拉纪', '寒武纪']],
    [{ old: 4580e6, young: 4520e6 }, ['冥古宙之前', '冥古宙']]
  ];
  for (const [view, expected] of cases) {
    assert.deepEqual(assertCoverage(view).map(b => b.name), expected);
  }
});

test('recent geological background resolves Pleistocene and Holocene without erasing thin bands', () => {
  const result = assertCoverage({ old: 2.58e6, young: 0 });
  assert.deepEqual(result.map(b => b.name), ['更新世', '全新世']);
  assert.equal(result[0].young, 11700);
  assert.equal(result[1].old, 11700);
  assert.deepEqual(names({ old: 12000, young: 11000 }), ['更新世', '全新世']);
  assert.deepEqual(names({ old: 1000, young: 0 }), ['全新世']);
  assert.deepEqual(names({ old: 3e6, young: 0 }), ['新近纪', '更新世', '全新世']);
});

test('coverage holds over deterministic varied zoom, pan, width, and out-of-domain windows', () => {
  for (const width of [80, 240, 900, 1800]) {
    for (const span of [1000, 20000, 1e6, 25e6, 200e6, 1e9, 5e9, DOMAIN]) {
      for (const ratio of [0, 0.08, 0.3, 0.75, 1]) {
        const young = (DOMAIN - span) * ratio;
        assertCoverage({ old: young + span, young }, width);
      }
    }
  }
  assertCoverage({ old: 15e9, young: -1e9 });
  assertCoverage({ old: 15e9, young: 14e9 });
  assertCoverage({ old: -1000, young: -2000 });
  assert.equal(JSON.stringify(eons), snapshot, 'The selector must not mutate supplied geological data.');
});

test('invalid input and broken data partitions fail explicitly', () => {
  assert.throws(() => bands(eons, { old: 1, young: 1 }, 900), RangeError);
  assert.throws(() => bands(eons, { old: 2, young: 0 }, 0), RangeError);
  const broken = JSON.parse(snapshot);
  broken[1].periods[0].end = 3500;
  assert.throws(() => bands(broken, { old: DOMAIN, young: 0 }, 900), /contiguous/);
});

test('browser UMD exposes the same API', () => {
  const browser = {};
  browser.window = browser;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../dist/geology-scale.js'), 'utf8'), browser);
  assert.equal(typeof browser.window.DeepTimeGeology.bands, 'function');
  assert.equal(browser.window.DeepTimeGeology.bands(eons, { old: DOMAIN, young: 0 }, 900).length, 5);
});

test('detail enrichment preserves original overview text separately as world', () => {
  const fresh = { window: {} };
  const originalData = fs.readFileSync(path.join(__dirname, '../dist/data.js'), 'utf8');
  const enrichment = fs.readFileSync(path.join(__dirname, '../dist/geology-details.js'), 'utf8');
  vm.runInNewContext(originalData, fresh);
  const originalEons = JSON.parse(JSON.stringify(fresh.window.DEEP_TIME_DATA.eons));
  vm.runInNewContext(enrichment, fresh);
  vm.runInNewContext(enrichment, fresh);
  fresh.window.DEEP_TIME_DATA.eons.forEach((eon, i) => {
    assert.equal(eon.world, originalEons[i].summary);
    eon.periods.forEach((period, j) => assert.equal(period.world, originalEons[i].periods[j].detail));
  });
});
