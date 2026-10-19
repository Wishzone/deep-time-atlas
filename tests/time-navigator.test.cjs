const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const scale = require('../dist/time-scale.js');

const context = vm.createContext({ window: { DeepTimeScale: scale } });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/time-navigator.js'), 'utf8'), context);
const TimeNavigator = context.window.TimeNavigator;

// Only browser boundaries are substituted. The real navigator handlers, rendering,
// interval projection and viewport math all execute for every dispatched gesture.
class Element {
  constructor(part) {
    this.dataset = part ? { overviewDrag: part } : {};
    this.style = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.classes = new Set();
    this.captures = new Set();
    this.clientWidth = 1036;
    this.left = 100;
    this.span = { hidden: false };
    this.classList = {
      add: name => this.classes.add(name),
      remove: name => this.classes.delete(name),
      toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name)
    };
  }
  addEventListener(type, listener) {
    const callbacks = this.listeners.get(type) || [];
    callbacks.push(listener);
    this.listeners.set(type, callbacks);
  }
  dispatch(type, supplied = {}) {
    const event = { target: this, button: 0, pointerId: 1, clientX: 0, shiftKey: false, repeat: false,
      prevented: false, preventDefault() { this.prevented = true; }, ...supplied };
    for (const listener of this.listeners.get(type) || []) listener(event);
    return event;
  }
  closest() { return this.dataset.overviewDrag ? this : null; }
  getBoundingClientRect() { return { left: this.left, width: this.clientWidth }; }
  setPointerCapture(id) { this.captures.add(id); }
  hasPointerCapture(id) { return this.captures.has(id); }
  releasePointerCapture(id) {
    this.captures.delete(id);
    // Deliver the follow-on event immediately to catch double-finalization bugs.
    this.dispatch('lostpointercapture', { pointerId: id });
  }
  focus() { this.focused = true; }
  querySelector(selector) {
    assert.equal(selector, 'span');
    return this.span;
  }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
}

function setup({ view = { old: 800000, young: 200000 }, domain = 1000000, minSpan = 1000, history = [] } = {}) {
  const elements = new Map();
  const root = new Element();
  const ids = { 'overview-start': 'old', 'overview-end': 'young', 'overview-window': 'move' };
  const timeline = {
    overview: root, domain, minSpan, view: { ...view }, history: history.map(v => ({ ...v })), events: [],
    manualCalls: 0, renders: 0,
    get span() { return this.view.old - this.view.young; },
    el(id) {
      if (!elements.has(id)) elements.set(id, new Element(ids[id]));
      return elements.get(id);
    },
    onManual() { this.manualCalls++; },
    remember() {
      const last = this.history.at(-1);
      if (!last || last.old !== this.view.old || last.young !== this.view.young) this.history.push({ ...this.view });
      if (this.history.length > 40) this.history.shift();
    },
    change(next, { remember = false } = {}) {
      if (remember) this.remember();
      this.view = scale.normalizeView(next, this.domain, this.minSpan);
      this.render();
    },
    render() { this.renders++; if (this.navigator) this.navigator.render(); }
  };
  const navigator = new TimeNavigator(timeline);
  timeline.navigator = navigator;
  navigator.render();
  const pointForAge = age => {
    const geometry = navigator.geometry();
    return root.left + geometry.pad + scale.xFor(age, geometry.range, geometry.plot);
  };
  const down = (part, x = pointForAge(part === 'young' ? timeline.view.young : timeline.view.old)) => {
    root.dispatch('pointerdown', { target: part ? navigator.parts[part] : root, clientX: x });
    return x;
  };
  const move = (x, pointerId = 1) => root.dispatch('pointermove', { clientX: x, pointerId });
  const up = () => root.dispatch('pointerup');
  const key = (part, value, options = {}) => navigator.parts[part].dispatch('keydown', { key: value, ...options });
  return { root, timeline, navigator, down, move, up, key, pointForAge, elements };
}

const bounds = timeline => {
  assert.ok(timeline.view.old <= timeline.domain);
  assert.ok(timeline.view.young >= 0);
  assert.ok(timeline.span >= timeline.minSpan);
};

test('dragging the older edge changes duration while keeping the younger endpoint fixed', () => {
  const h = setup();
  const start = h.down('old');
  assert.equal(h.root.hasPointerCapture(1), true);
  assert.equal(h.navigator.parts.old.focused, true);
  h.move(start + 100);
  assert.deepEqual(h.timeline.view, { old: 700000, young: 200000 });
  h.move(start - 100);
  assert.deepEqual(h.timeline.view, { old: 900000, young: 200000 });
  h.up();
  assert.equal(h.root.hasPointerCapture(1), false);
  assert.equal(h.root.classes.has('is-adjusting'), false);
  assert.equal(h.navigator.drag, null);
});

test('dragging the younger edge changes duration while keeping the older endpoint fixed', () => {
  const h = setup();
  const start = h.down('young');
  h.move(start - 100);
  assert.deepEqual(h.timeline.view, { old: 800000, young: 300000 });
  h.move(start + 100);
  assert.deepEqual(h.timeline.view, { old: 800000, young: 100000 });
  h.up();
});

test('edge drags stop at the minimum duration and domain boundaries without moving the opposite edge', () => {
  for (const part of ['old', 'young']) {
    const h = setup();
    const fixed = part === 'old' ? 'young' : 'old';
    const originalFixed = h.timeline.view[fixed];
    const start = h.down(part);
    h.move(start + (part === 'old' ? 10000 : -10000));
    assert.equal(h.timeline.span, h.timeline.minSpan);
    assert.equal(h.timeline.view[fixed], originalFixed);
    bounds(h.timeline);
    h.move(start + (part === 'old' ? -10000 : 10000));
    assert.equal(h.timeline.view[part], part === 'old' ? h.timeline.domain : 0);
    assert.equal(h.timeline.view[fixed], originalFixed);
    bounds(h.timeline);
    h.up();
  }
});

test('middle dragging preserves duration, clamps at both ends and records one undo entry per gesture', () => {
  const h = setup();
  const original = { ...h.timeline.view };
  const start = h.down('move');
  h.move(start + 100);
  assert.deepEqual(h.timeline.view, { old: 700000, young: 100000 });
  h.move(start + 2000);
  assert.deepEqual(h.timeline.view, { old: 600000, young: 0 });
  h.move(start - 2000);
  assert.deepEqual(h.timeline.view, { old: 1000000, young: 400000 });
  assert.equal(h.timeline.span, 600000);
  assert.equal(h.timeline.manualCalls, 1);
  h.up();
  assert.deepEqual(h.timeline.history, [original]);
});

test('other pointers and secondary buttons cannot alter or terminate an active gesture', () => {
  const h = setup();
  h.root.dispatch('pointerdown', { target: h.navigator.parts.old, button: 2, clientX: 300 });
  assert.equal(h.navigator.drag, null);
  assert.equal(h.timeline.history.length, 0);
  const start = h.down('move');
  h.move(start + 100, 2);
  h.root.dispatch('pointerup', { pointerId: 2 });
  assert.deepEqual(h.timeline.view, { old: 800000, young: 200000 });
  assert.ok(h.navigator.drag);
  h.move(start + 100);
  h.up();
  assert.deepEqual(h.timeline.view, { old: 700000, young: 100000 });
});

test('pointer cancellation restores both endpoints and the entire pre-gesture history', () => {
  const history = [{ old: 1000000, young: 0 }, { old: 900000, young: 100000 }];
  for (const ending of ['pointercancel', 'lostpointercapture']) {
    const h = setup({ history });
    const original = { ...h.timeline.view };
    const start = h.down('old');
    h.move(start + 250);
    assert.notDeepEqual(h.timeline.view, original);
    h.root.dispatch(ending);
    assert.deepEqual(h.timeline.view, original);
    assert.deepEqual(h.timeline.history, history);
    assert.equal(h.navigator.drag, null);
    assert.equal(h.root.hasPointerCapture(1), false);
  }
});

test('a track click and drag can be cancelled back to the selection before recentering', () => {
  const h = setup({ view: { old: 700000, young: 400000 } });
  const original = { ...h.timeline.view };
  const start = h.down(null, h.pointForAge(200000));
  assert.deepEqual(h.timeline.view, { old: 350000, young: 50000 });
  h.move(start - 50);
  h.root.dispatch('pointercancel');
  assert.deepEqual(h.timeline.view, original);
  assert.equal(h.timeline.history.length, 0);
});

test('clicking and releasing or dragging back to the original window creates no undo entry', () => {
  const history = [{ old: 1000000, young: 0 }];
  const h = setup({ history });
  h.down('old');
  h.up();
  assert.deepEqual(h.timeline.history, history);
  const start = h.down('move');
  h.move(start + 100);
  h.move(start);
  h.up();
  assert.deepEqual(h.timeline.history, history);
});

test('localized overview keeps one reference scale during dragging and recomputes only after release', () => {
  const h = setup({ domain: 13800000000, minSpan: 100, view: { old: 100000, young: 99000 } });
  const initial = { ...h.navigator.geometry().range };
  assert.equal(initial.localized, true);
  const start = h.down('young');
  h.move(start + 100);
  assert.deepEqual(h.timeline.view, { old: 100000, young: 98600 });
  assert.deepEqual(h.navigator.geometry().range, initial);
  h.move(start + 200);
  assert.deepEqual(h.timeline.view, { old: 100000, young: 98200 });
  assert.deepEqual(h.navigator.geometry().range, initial);
  h.up();
  assert.notDeepEqual(h.navigator.geometry().range, initial);
  assert.equal(h.navigator.geometry().range.localized, true);
});

test('middle keyboard navigation preserves duration and Home/End reach exact domain edges', () => {
  const h = setup();
  const left = h.key('move', 'ArrowLeft');
  assert.equal(left.prevented, true);
  assert.deepEqual(h.timeline.view, { old: 830000, young: 230000 });
  h.key('move', 'ArrowRight', { shiftKey: true });
  assert.deepEqual(h.timeline.view, { old: 680000, young: 80000 });
  h.key('move', 'Home');
  assert.deepEqual(h.timeline.view, { old: 1000000, young: 400000 });
  h.key('move', 'ArrowLeft');
  assert.equal(h.timeline.view.old, 1000000);
  h.key('move', 'End');
  assert.deepEqual(h.timeline.view, { old: 600000, young: 0 });
  h.key('move', 'ArrowRight');
  assert.equal(h.timeline.view.young, 0);
  assert.equal(h.timeline.span, 600000);
});

test('edge keyboard Home/End and arrows keep the opposite endpoint and enforce minimum duration', () => {
  const old = setup();
  old.key('old', 'ArrowRight');
  assert.deepEqual(old.timeline.view, { old: 770000, young: 200000 });
  old.key('old', 'Home');
  assert.deepEqual(old.timeline.view, { old: 1000000, young: 200000 });
  old.key('old', 'End');
  assert.deepEqual(old.timeline.view, { old: 201000, young: 200000 });
  old.key('old', 'ArrowRight', { shiftKey: true });
  assert.deepEqual(old.timeline.view, { old: 201000, young: 200000 });
  const young = setup();
  young.key('young', 'ArrowLeft');
  assert.deepEqual(young.timeline.view, { old: 800000, young: 230000 });
  young.key('young', 'Home');
  assert.deepEqual(young.timeline.view, { old: 800000, young: 799000 });
  young.key('young', 'ArrowLeft', { shiftKey: true });
  assert.deepEqual(young.timeline.view, { old: 800000, young: 799000 });
  young.key('young', 'End');
  assert.deepEqual(young.timeline.view, { old: 800000, young: 0 });
  young.key('young', 'ArrowRight');
  assert.equal(young.timeline.view.young, 0);
  bounds(old.timeline);
  bounds(young.timeline);
});

test('keyboard repeats share an undo point and Escape cancels an in-progress pointer gesture', () => {
  const h = setup();
  const original = { ...h.timeline.view };
  h.key('move', 'ArrowLeft');
  h.key('move', 'ArrowLeft', { repeat: true });
  h.key('move', 'ArrowLeft', { repeat: true });
  assert.deepEqual(h.timeline.history, [original]);
  const beforeDrag = { ...h.timeline.view };
  const beforeHistory = h.timeline.history.map(v => ({ ...v }));
  const start = h.down('young');
  h.move(start - 100);
  const escape = h.key('young', 'Escape');
  assert.equal(escape.prevented, true);
  assert.deepEqual(h.timeline.view, beforeDrag);
  assert.deepEqual(h.timeline.history, beforeHistory);
  assert.equal(h.navigator.drag, null);
  const unrelated = h.key('young', 'Tab');
  assert.equal(unrelated.prevented, false);
});
