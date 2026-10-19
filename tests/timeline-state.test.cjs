const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const scale = require('../dist/time-scale.js');

const DOMAIN = 13_800_000_000;
const context = { window: { DeepTimeScale: scale } };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/timeline.js'), 'utf8'), context);

function timelineAtLastGlacial() {
  const timeline = Object.create(context.window.DeepTimeTimeline.prototype);
  Object.assign(timeline, {
    domain: DOMAIN, minSpan: 1000, view: { old: 130000, young: 0 },
    history: [{ old: DOMAIN, young: 0 }, { old: 2_580_000, young: 0 }],
    events: [{ id: 'last-glacial', yearsAgo: 115000, category: 'ice' }],
    selectedId: 'last-glacial', openGroup: null, renderCount: 0,
    render() { this.renderCount += 1; }
  });
  return timeline;
}

test('filtering to distant life events keeps the climate viewport and its navigation history', () => {
  const timeline = timelineAtLastGlacial();
  const history = timeline.history;
  const originalHistory = history.map(view => ({ ...view }));
  const lifeEvents = [{ id: 'early-life', yearsAgo: 3_500_000_000, category: 'life' }];
  timeline.setEvents(lifeEvents, { domainOld: DOMAIN, selectedId: 'early-life', reset: false });

  assert.deepEqual(timeline.view, { old: 130000, young: 0 });
  assert.equal(timeline.history, history);
  assert.deepEqual(timeline.history, originalHistory);
  assert.equal(timeline.events, lifeEvents);
  assert.equal(timeline.selectedId, 'early-life');
  assert.equal(timeline.renderCount, 1);

  // The back action must still recover the view preceding the climate close-up.
  timeline.change(timeline.history.pop());
  assert.deepEqual(timeline.view, { old: 2_580_000, young: 0 });
});

test('changing the event filter closes a cluster containing events from the old filter', () => {
  const timeline = timelineAtLastGlacial();
  timeline.openGroup = { events: timeline.events, age: 115000, minAge: 115000, maxAge: 115000 };
  const humans = [{ id: 'homo-sapiens', yearsAgo: 300000, category: 'human' }];
  timeline.setEvents(humans, { domainOld: DOMAIN, selectedId: 'homo-sapiens', reset: false });

  assert.equal(timeline.openGroup, null);
  assert.deepEqual(timeline.view, { old: 130000, young: 0 });
  assert.deepEqual(timeline.events.map(event => event.id), ['homo-sapiens']);
  assert.equal(timeline.renderCount, 1);
});

test('an empty filter preserves the viewport and history so the user can continue exploring', () => {
  const timeline = timelineAtLastGlacial();
  const history = timeline.history;
  timeline.openGroup = { events: timeline.events };
  timeline.setEvents([], { domainOld: DOMAIN, selectedId: undefined, reset: false });

  assert.deepEqual(timeline.view, { old: 130000, young: 0 });
  assert.equal(timeline.history, history);
  assert.equal(timeline.history.length, 2);
  assert.equal(timeline.openGroup, null);
  assert.equal(timeline.selectedId, undefined);
  assert.equal(timeline.events.length, 0);
  assert.equal(timeline.renderCount, 1);
});

test('preserving a view still clamps its bounds if the allowed domain becomes smaller', () => {
  const timeline = timelineAtLastGlacial();
  timeline.view = { old: 10_000_000, young: 9_000_000 };
  timeline.setEvents([], { domainOld: 7_000_000, reset: false });
  assert.deepEqual(timeline.view, { old: 7_000_000, young: 6_000_000 });
  assert.equal(timeline.span, 1_000_000);
});
