const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const scale = require('../dist/time-scale.js');
const DOMAIN = 13_800_000_000;

function node() {
  return {
    textContent: '', innerHTML: '', hidden: false, dataset: {}, style: {}, attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    insertAdjacentHTML(position, html) { this.innerHTML += html; },
    contains() { return false; },
    focus() { this.focusCount = (this.focusCount || 0) + 1; },
    querySelector() { return this.closeButton || (this.closeButton = node()); },
    querySelectorAll(selector) {
      const key = selector === '[data-group]' ? 'group' : 'pick';
      this.buttons = [...this.innerHTML.matchAll(new RegExp(`data-${key}="([^"]+)"`, 'g'))].map(match => ({ ...node(), dataset: { [key]: match[1] } }));
      return this.buttons;
    }
  };
}

function harness(events, { width = 1000 } = {}) {
  const note = node();
  const document = { activeElement: null, getElementById: id => id === 'event-view-note' ? note : null };
  const context = { document, window: { DeepTimeScale: scale } };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/timeline.js'), 'utf8'), context);
  const timeline = Object.create(context.window.DeepTimeTimeline.prototype);
  const elements = new Map();
  const element = id => { if (!elements.has(id)) elements.set(id, node()); return elements.get(id); };
  Object.assign(timeline, {
    events, allEvents: events, selectedId: events[0]?.id, domain: DOMAIN, minSpan: 1000,
    view: { old: 130000, young: 0 }, history: [], follow: true, openGroup: null,
    stage: node(), bounds: () => ({ width, pad: 38, plot: Math.max(1, width - 76) }),
    el: element, backgroundBands: () => [], renderOverview() {},
    climate: { render: () => ({ height: 302, shade: '', tracks: '', buttons: '' }), bindButtons() {} },
    onManual() {}, onSelect() {}
  });
  return { timeline, note, element, document };
}

test('the transparency event in the reported 827,000-year viewport has no outside-view warning', () => {
  const events = [
    { id: 'big-bang', title: '宇宙大爆炸', date: '138 亿年前', yearsAgo: DOMAIN, category: 'cosmos' },
    { id: 'first-atoms', title: '宇宙第一次变得透明', date: '约 137.9962 亿年前', yearsAgo: 13_799_620_000, category: 'cosmos' }
  ];
  const { timeline, note } = harness(events);
  timeline.view = { old: DOMAIN, young: 13_799_173_000 };
  note.hidden = false;
  note.textContent = '旧的视窗外提示';
  timeline.select('first-atoms', { follow: false });
  assert.equal(timeline.span, 827000);
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
});

test('following an off-screen selection updates its warning after the new viewport settles', () => {
  const events = [
    { id: 'older', title: '较早的事件', yearsAgo: 200000, category: 'life' },
    { id: 'recent', title: '较近的事件', yearsAgo: 50000, category: 'human' }
  ];
  const { timeline, note } = harness(events, { width: 0 });
  timeline.select('older', { follow: false });
  assert.equal(note.hidden, false);
  assert.match(note.textContent, /较早的事件/);
  timeline.select('older', { follow: true });
  assert.ok(timeline.view.old >= 200000 && timeline.view.young <= 200000);
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
});

test('warning state follows panning and inclusive boundaries even while the plot has zero layout width', () => {
  const { timeline, note } = harness([{ id: 'event', title: '所选事件', yearsAgo: 10000 }], { width: 0 });
  timeline.change({ old: 9000, young: 0 });
  assert.equal(note.hidden, false);
  timeline.change({ old: 10000, young: 0 });
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
  timeline.change({ old: 11000, young: 10000 });
  assert.equal(note.hidden, true);
  timeline.change({ old: 12000, young: 11000 });
  assert.equal(note.hidden, false);
  timeline.select(null);
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
});

test('a real event label opens its reader and does not take focus back from it', () => {
  const event = { id: 'event', title: '生命事件', date: '5 万年前', yearsAgo: 50000, category: 'life' };
  const { timeline, element, document } = harness([event]);
  const calls = [], reader = {};
  timeline.onSelect = (id, follow, openDetails) => {
    calls.push({ id, follow, openDetails });
    timeline.select(id, { follow });
    document.activeElement = reader;
  };
  timeline.render();
  element('time-map-labels').buttons[0].onclick();
  assert.deepEqual(calls, [{ id: 'event', follow: true, openDetails: true }]);
  assert.equal(document.activeElement, reader);
  assert.equal(timeline.stage.focusCount || 0, 0);
});

test('choosing an individual item in a coincident-date cluster opens details without forcing a new viewport', () => {
  const events = [
    { id: 'one', title: '事件一', date: '1 万年前', yearsAgo: 10000, category: 'life' },
    { id: 'two', title: '事件二', date: '1 万年前', yearsAgo: 10000, category: 'human' }
  ];
  const { timeline, element, document } = harness(events);
  const calls = [], reader = {};
  timeline.openGroup = { events, minAge: 10000, maxAge: 10000, age: 10000 };
  timeline.onSelect = (id, follow, openDetails) => { calls.push({ id, follow, openDetails }); document.activeElement = reader; };
  timeline.renderCluster();
  element('time-cluster-panel').buttons[1].onclick();
  assert.deepEqual(calls, [{ id: 'two', follow: false, openDetails: true }]);
  assert.deepEqual(timeline.view, { old: 130000, young: 0 });
  assert.equal(document.activeElement, reader);
  assert.equal(timeline.stage.focusCount || 0, 0);
});

test('expanding a cluster selects a visible representative without opening a mobile reader', () => {
  const events = [
    { id: 'one', title: '事件一', date: '1 万年前', yearsAgo: 10000, category: 'life' },
    { id: 'two', title: '事件二', date: '5000 年前', yearsAgo: 5000, category: 'human' }
  ];
  const { timeline, note } = harness(events);
  const calls = [];
  timeline.onSelect = (id, follow, openDetails) => { calls.push({ id, follow, openDetails }); timeline.select(id, { follow }); };
  timeline.openCluster({ events, minAge: 5000, maxAge: 10000, age: 7500 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].openDetails, false);
  assert.equal(calls[0].follow, false);
  assert.ok(timeline.span < 130000);
  assert.equal(note.hidden, true);
  assert.equal(note.textContent, '');
  assert.equal(timeline.stage.focusCount, 1);
});
