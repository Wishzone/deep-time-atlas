const test = require('node:test');
const assert = require('node:assert/strict');
const scale = require('../dist/time-scale.js');
const DOMAIN = 13_800_000_000;

test('resizing one edge fixes the opposite endpoint and never mutates the view', () => {
  const view = Object.freeze({ old: 10_000, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'old', 15_000, DOMAIN), { old: 15_000, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'old', 6000, DOMAIN), { old: 6000, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'young', 6000, DOMAIN), { old: 10_000, young: 6000 });
  assert.deepEqual(scale.resizeView(view, 'young', 1000, DOMAIN), { old: 10_000, young: 1000 });
});

test('crossing handles stops at the minimum span instead of reversing or moving the fixed edge', () => {
  const view = { old: 10_000, young: 3000 };
  assert.deepEqual(scale.resizeView(view, 'old', 2000, DOMAIN), { old: 4000, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'young', 20_000, DOMAIN), { old: 10_000, young: 9000 });
  assert.deepEqual(scale.resizeView(view, 'old', 3000, DOMAIN, 250), { old: 3250, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'young', 10_000, DOMAIN, 250), { old: 10_000, young: 9750 });
});

test('resize clamps to both global boundaries and supports domains smaller than the requested minimum', () => {
  const view = { old: 10_000, young: 3000 };
  assert.deepEqual(scale.resizeView(view, 'old', DOMAIN * 2, DOMAIN), { old: DOMAIN, young: 3000 });
  assert.deepEqual(scale.resizeView(view, 'young', -10_000, DOMAIN), { old: 10_000, young: 0 });
  assert.deepEqual(scale.resizeView({ old: 500, young: 0 }, 'old', 100, 500), { old: 500, young: 0 });
  assert.deepEqual(scale.resizeView({ old: 500, young: 0 }, 'young', 100, 500), { old: 500, young: 0 });
});

test('invalid edges throw, while a non-finite pointer age safely preserves the valid current view', () => {
  const view = { old: DOMAIN - 10_000.123, young: DOMAIN - 20_000.456 };
  for (const age of [NaN, Infinity, -Infinity, undefined, '1000']) {
    for (const edge of ['old', 'young']) {
      const result = scale.resizeView(view, edge, age, DOMAIN);
      assert.deepEqual(result, view);
      assert.notEqual(result, view);
    }
  }
  for (const edge of ['', 'left', undefined]) {
    assert.throws(() => scale.resizeView(view, edge, 10, DOMAIN), RangeError);
  }
});

test('resize maintains anchored endpoints and a representable minimum span at very large ages', () => {
  for (const domain of [DOMAIN, 1e15, 1e19]) {
    const view = { old: domain, young: domain - 1e6 };
    const oldDrag = scale.resizeView(view, 'old', view.young - 1e6, domain);
    const youngDrag = scale.resizeView(view, 'young', domain + 1e6, domain);
    assert.equal(oldDrag.young, view.young);
    assert.equal(youngDrag.old, view.old);
    for (const result of [oldDrag, youngDrag]) {
      assert.ok(Number.isFinite(result.old) && Number.isFinite(result.young));
      assert.ok(result.old <= domain && result.young >= 0);
      assert.ok(result.old - result.young >= 1000);
    }
  }
});

test('full and sufficiently wide selections keep the global overview', () => {
  const global = { old: DOMAIN, young: 0, localized: false };
  assert.deepEqual(scale.overviewWindow({ old: DOMAIN, young: 0 }, DOMAIN, 900), global);
  assert.deepEqual(scale.overviewWindow({ old: DOMAIN / 2, young: 0 }, DOMAIN, 900), global);
  const thresholdView = { old: DOMAIN * 0.08, young: 0 };
  assert.deepEqual(scale.overviewWindow(thresholdView, DOMAIN, 1000), global);
});

test('a fine selection gets a centered four-span linear overview without modifying the view', () => {
  const view = Object.freeze({ old: 20_000, young: 10_000 });
  assert.deepEqual(scale.overviewWindow(view, DOMAIN, 900), { old: 40_000, young: 0, localized: true });
  const interior = Object.freeze({ old: 1_100_000, young: 1_000_000 });
  const local = scale.overviewWindow(interior, DOMAIN, 900);
  assert.deepEqual(local, { old: 1_250_000, young: 850_000, localized: true });
  assert.equal(local.old - local.young, (interior.old - interior.young) * 4);
  assert.equal(scale.xFor(interior.old, local, 900), 337.5);
  assert.equal(scale.xFor(interior.young, local, 900), 562.5);
});

test('local overview shifts at either domain edge while preserving its span', () => {
  assert.deepEqual(scale.overviewWindow({ old: 1000, young: 0 }, DOMAIN, 900), {
    old: 4000, young: 0, localized: true
  });
  assert.deepEqual(scale.overviewWindow({ old: DOMAIN, young: DOMAIN - 1000 }, DOMAIN, 900), {
    old: DOMAIN, young: DOMAIN - 4000, localized: true
  });
  assert.deepEqual(scale.overviewWindow({ old: 500, young: 0 }, 500, 900), {
    old: 500, young: 0, localized: false
  });
});

test('narrow overviews use a proportional threshold instead of treating the whole width as too small', () => {
  const global = { old: DOMAIN, young: 0, localized: false };
  for (const width of [1, 40, 160, 300]) {
    assert.deepEqual(scale.overviewWindow({ old: DOMAIN, young: 0 }, DOMAIN, width), global);
    assert.deepEqual(scale.overviewWindow({ old: DOMAIN / 4, young: 0 }, DOMAIN, width), global);
    assert.equal(scale.overviewWindow({ old: DOMAIN / 10, young: 0 }, DOMAIN, width).localized, true);
  }
});

test('forceGlobal and unavailable widths safely return the global reference', () => {
  const fine = { old: 1000, young: 0 };
  const global = { old: DOMAIN, young: 0, localized: false };
  assert.deepEqual(scale.overviewWindow(fine, DOMAIN, 900, true), global);
  for (const width of [0, -1, undefined, NaN, Infinity]) {
    assert.deepEqual(scale.overviewWindow(fine, DOMAIN, width), global);
  }
});

test('large-age local overviews stay finite, in bounds, and contain the full selection', () => {
  for (const domain of [DOMAIN, 1e15, 1e19]) {
    for (const view of [
      { old: domain, young: domain - 1e6 },
      { old: domain / 2, young: domain / 2 - 1e6 }
    ]) {
      const local = scale.overviewWindow(view, domain, 900);
      assert.ok(Number.isFinite(local.old) && Number.isFinite(local.young));
      assert.ok(local.old <= domain && local.young >= 0);
      assert.ok(local.old >= view.old && local.young <= view.young);
      assert.equal(local.old - local.young, (view.old - view.young) * 4);
      assert.equal(local.localized, true);
    }
  }
});

test('new helpers share existing domain and minimum-span validation', () => {
  for (const domain of [0, -1, Infinity, NaN]) {
    assert.throws(() => scale.resizeView({ old: 1000, young: 0 }, 'old', 500, domain), RangeError);
    assert.throws(() => scale.overviewWindow({ old: 1000, young: 0 }, domain, 900), RangeError);
  }
  assert.throws(() => scale.resizeView({ old: 1000, young: 0 }, 'old', 500, DOMAIN, 0), RangeError);
  assert.throws(() => scale.overviewWindow({ old: 1000, young: 0 }, DOMAIN, 900, false, 0), RangeError);
});
