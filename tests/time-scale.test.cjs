const test = require('node:test');
const assert = require('node:assert/strict');
const scale = require('../dist/time-scale.js');
const DOMAIN = 13_800_000_000;
const near = (actual, expected, tolerance = 0.00001) => assert.ok(
  Math.abs(actual - expected) <= tolerance,
  `${actual} should equal ${expected} within ${tolerance}`
);

test('equal durations occupy equal distances, without logarithmic distortion', () => {
  const view = { old: DOMAIN, young: 0 };
  const x = age => scale.xFor(age, view, 1380);
  near(x(DOMAIN), 0);
  near(x(0), 1380);
  near(x(9_000_000_000) - x(10_000_000_000), 100);
  near(x(1_000_000_000) - x(2_000_000_000), 100);
  near((x(1_000_000_000) - x(2_000_000_000)) / (x(100_000_000) - x(200_000_000)), 10);
});

test('forward and inverse mapping agree at cosmic, geological and human scales', () => {
  for (const view of [{ old: DOMAIN, young: 0 }, { old: 500_000_000, young: 100_000_000 }, { old: 1000, young: 0 }, { old: DOMAIN, young: DOMAIN - 1000 }]) {
    for (let i = 0; i <= 100; i += 1) {
      const x = i * 10;
      near(scale.xFor(scale.ageAt(x, view, 1000), view, 1000), x, 0.00001);
    }
  }
});

test('normalization preserves span while shifting at either domain edge', () => {
  assert.deepEqual(scale.normalizeView({ old: 5000, young: -2000 }, DOMAIN), { old: 7000, young: 0 });
  assert.deepEqual(scale.normalizeView({ old: DOMAIN + 2000, young: DOMAIN - 5000 }, DOMAIN), { old: DOMAIN, young: DOMAIN - 7000 });
  assert.deepEqual(scale.normalizeView({ old: DOMAIN * 2, young: -10 }, DOMAIN), { old: DOMAIN, young: 0 });
  assert.deepEqual(scale.normalizeView({ old: 50, young: 100 }, DOMAIN), { old: 1000, young: 0 });
  assert.deepEqual(scale.normalizeView({ old: 20, young: 10 }, 500), { old: 500, young: 0 });
});

test('zoom preserves the date beneath the pointer whenever boundaries allow', () => {
  const view = { old: 12_000_000_000, young: 2_000_000_000 };
  for (const ratio of [0, 0.1, 0.25, 0.5, 0.85, 1]) {
    for (const factor of [1, 1.1, 2, 10, 1000, 1_000_000]) {
      const zoom = scale.zoomView(view, factor, ratio, DOMAIN);
      near(scale.ageAt(ratio * 1000, zoom, 1000), scale.ageAt(ratio * 1000, view, 1000));
      near(zoom.old - zoom.young, (view.old - view.young) / factor);
    }
  }
});

test('zoom in and out is reversible away from boundary clamping', () => {
  const view = { old: 1_000_000, young: 200_000 };
  const zoom = scale.zoomView(view, 2.5, 0.37, DOMAIN);
  const restored = scale.zoomView(zoom, 1 / 2.5, 0.37, DOMAIN);
  near(restored.old, view.old);
  near(restored.young, view.young);
});

test('zoom runs from 13.8 billion years down to one thousand years and back', () => {
  let view = { old: DOMAIN, young: 0 };
  for (let i = 0; i < 30; i += 1) view = scale.zoomView(view, 2, 1, DOMAIN);
  assert.deepEqual(view, { old: 1000, young: 0 });
  for (let i = 0; i < 30; i += 1) view = scale.zoomView(view, 0.5, 1, DOMAIN);
  assert.deepEqual(view, { old: DOMAIN, young: 0 });
  assert.throws(() => scale.zoomView(view, 0, 0.5, DOMAIN), RangeError);
});

test('panning maintains duration and clamps at both oldest and youngest ends', () => {
  const view = { old: 7000, young: 3000 };
  assert.deepEqual(scale.panView(view, 500, DOMAIN), { old: 7500, young: 3500 });
  assert.deepEqual(scale.panView(view, -100_000, DOMAIN), { old: 4000, young: 0 });
  assert.deepEqual(scale.panView(view, DOMAIN, DOMAIN), { old: DOMAIN, young: DOMAIN - 4000 });
});

test('fit includes every endpoint with padding and treats same-date events safely', () => {
  assert.deepEqual(scale.fitAges([10_000, 30_000], DOMAIN), { old: 33_600, young: 6400 });
  assert.deepEqual(scale.fitAges([10_000, 10_000], DOMAIN), { old: 10_500, young: 9500 });
  assert.deepEqual(scale.fitAges([0, 0], DOMAIN), { old: 1000, young: 0 });
  assert.deepEqual(scale.fitAges([DOMAIN], DOMAIN), { old: DOMAIN, young: DOMAIN - 1000 });
  assert.deepEqual(scale.fitAges([], DOMAIN), { old: DOMAIN, young: 0 });
});

test('ticks use 1/2/5 intervals and remain sparse, ordered and linear at all scales', () => {
  for (const span of [DOMAIN, 4_600_000_000, 538_800_000, 2_580_000, 30_000, 1000]) {
    for (const width of [320, 768, 1200]) {
      const view = { old: span, young: 0 };
      const { step, ticks } = scale.ticks(view, width);
      const leading = step / 10 ** Math.floor(Math.log10(step));
      assert.ok([1, 2, 5].includes(leading));
      assert.ok(ticks.length <= Math.floor(width / 100) + 1);
      ticks.forEach((tick, index) => {
        assert.ok(tick.age >= view.young && tick.age <= view.old);
        near(tick.x, scale.xFor(tick.age, view, width));
        if (index) {
          near(ticks[index - 1].age - tick.age, step);
          assert.ok(tick.x > ticks[index - 1].x);
        }
      });
    }
  }
  assert.deepEqual(scale.ticks({ old: 1000, young: 0 }, 0).ticks, []);
});

test('transitive clustering filters the viewport and keeps original true dates', () => {
  const events = [
    { id: 'outside-old', yearsAgo: 1100 }, { id: 'c', yearsAgo: 840 },
    { id: 'a', yearsAgo: 900 }, { id: 'outside-young', yearsAgo: -1 },
    { id: 'b', yearsAgo: 870 }, { id: 'd', yearsAgo: 500 }, { id: 'now', yearsAgo: 0 }
  ];
  const original = events.slice();
  const groups = scale.groupEvents(events, { old: 1000, young: 0 }, 1000, 32);
  assert.equal(groups.length, 3);
  assert.deepEqual(groups[0].events.map(event => event.id), ['a', 'b', 'c']);
  assert.equal(groups[0].age, 870);
  assert.equal(groups[0].minAge, 840);
  assert.equal(groups[0].maxAge, 900);
  near(groups[0].x, 130);
  assert.equal(groups[1].events[0], events[5]);
  assert.equal(groups[2].events[0].id, 'now');
  assert.deepEqual(events, original);
  assert.equal(events[2].yearsAgo, 900);
});

test('clusters split as the same dates become further apart on screen', () => {
  const events = [{ yearsAgo: 10_000 }, { yearsAgo: 20_000 }, { yearsAgo: 30_000 }];
  assert.equal(scale.groupEvents(events, { old: 1_000_000, young: 0 }, 1000).length, 1);
  assert.equal(scale.groupEvents(events, { old: 100_000, young: 0 }, 1000).length, 3);
});

test('coincident dates stay grouped even at maximum zoom', () => {
  const a = { yearsAgo: 10_000 };
  const b = { age: 10_000 };
  const groups = scale.groupEvents([a, b], { old: 10_500, young: 9500 }, 1200, 0);
  assert.deepEqual(groups, [{ events: [a, b], age: 10_000, x: 600, minAge: 10_000, maxAge: 10_000 }]);
});

test('mixed navigation remains finite, in bounds and invertible through repeated gestures', () => {
  let state = 123456;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  let view = { old: DOMAIN, young: 0 };
  for (let i = 0; i < 400; i += 1) {
    view = scale.zoomView(view, 0.5 + random() * 3, random(), DOMAIN);
    view = scale.panView(view, (random() - 0.5) * (view.old - view.young), DOMAIN);
    assert.ok(view.old <= DOMAIN && view.young >= 0);
    assert.ok(view.old - view.young >= 999.99999);
    const age = scale.ageAt(386, view, 1000);
    near(scale.xFor(age, view, 1000), 386, 0.00001);
  }
});
