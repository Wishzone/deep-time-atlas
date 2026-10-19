const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const scale = require('../dist/time-scale.js');

function loadClimate(lifeContext = {}, document) {
  const context = { window: { DeepTimeScale: scale, LIFE_CONTEXT: lifeContext }, document };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/climate-overlay.js'), 'utf8'), context);
  return context.window.TimelineClimate;
}

function renderInterval(interval, view, plot = 1000) {
  return renderIntervals([interval], view, plot);
}

function renderIntervals(intervals, view, plot = 1000, { selectedId = intervals[0]?.id, expanded = false } = {}) {
  const Climate = loadClimate();
  const instance = Object.create(Climate.prototype);
  const shortToggle = { attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } };
  Object.assign(instance, {
    timeline: { view }, enabled: true, selected: intervals.find(interval => interval.id === selectedId), showShortIntervals: expanded,
    intervals: intervals.map(interval => ({ kind: 'glacial', approximate: true, ...interval })),
    panel: { querySelector: () => null }, controls: { querySelector: () => shortToggle }
  });
  return { ...instance.render({ pad: 38, plot, width: plot + 76 }), shortToggle };
}

function bars(output) {
  return [...output.tracks.matchAll(/<rect class="climate-range"[^>]*>/g)].map(([tag]) => {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    return { id: attrs['data-climate'], row: Number(attrs['data-row']), x: Number(attrs.x), y: Number(attrs.y), width: Number(attrs.width), height: Number(attrs.height) };
  });
}

function realIntervals() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist/climate-data.js'), 'utf8'), context);
  return context.window.CLIMATE_DATA.intervals;
}

test('ranges extending beyond both viewport ends have continuation marks and no false boundaries', () => {
  const output = renderInterval({ id: 'icehouse', title: '长期冰室', start: 34000000, end: 0 }, { old: 23640, young: 18360 });
  assert.doesNotMatch(output.shade, /data-climate-guide/);
  assert.doesNotMatch(output.tracks, /data-climate-boundary/);
  assert.match(output.tracks, /data-climate-continuation="icehouse" data-side="old"/);
  assert.match(output.tracks, /data-climate-continuation="icehouse" data-side="young"/);
  assert.match(output.buttons, /aria-label="[^"]*向更早年代延续至视窗外[^"]*向较近年代延续至视窗外/);
  assert.match(output.tracks, /width="1000" height="20"/);
});

test('only the real endpoint receives a boundary and alignment guide when the other end is clipped', () => {
  const output = renderInterval({ id: 'partial', title: '冰川阶段', start: 1500, end: 300 }, { old: 1000, young: 0 });
  assert.doesNotMatch(output.shade, /data-side="old"/);
  assert.match(output.shade, /data-climate-guide="partial" data-side="young" d="M 738 4/);
  assert.doesNotMatch(output.tracks, /data-climate-boundary="partial" data-side="old"/);
  assert.match(output.tracks, /data-climate-boundary="partial" data-side="young"/);
  assert.match(output.tracks, /data-climate-continuation="partial" data-side="old"/);
  assert.doesNotMatch(output.tracks, /data-climate-continuation="partial" data-side="young"/);
});

test('endpoints coinciding with viewport limits are real boundaries, not continuation marks', () => {
  const output = renderInterval({ id: 'exact', title: '完整区间', start: 1000, end: 200 }, { old: 1000, young: 200 });
  assert.equal((output.shade.match(/data-climate-guide/g) || []).length, 2);
  assert.equal((output.tracks.match(/data-climate-boundary/g) || []).length, 2);
  assert.doesNotMatch(output.tracks, /data-climate-continuation/);
  assert.doesNotMatch(output.buttons, /延续至视窗外/);
});

test('an interval continuing to the present is labelled today and ends at the present boundary', () => {
  const output = renderInterval({ id: 'present', title: '间冰期', start: 11700, end: 0 }, { old: 20000, young: 0 });
  assert.match(output.buttons, /title="[^"]*今天[^"]*延续至今天/);
  assert.match(output.buttons, />间冰期 · 至今<\/button>/);
  assert.match(output.shade, /data-climate-guide="present" data-side="young" d="M 1038 4/);
  assert.doesNotMatch(output.tracks, /data-climate-continuation/);
});

test('selected subpixel durations remain subpixel and never acquire an enlarged clickable bar', () => {
  const output = renderInterval({ id: 'brief', title: '短暂阶段', start: 1000, end: 999 }, { old: 1000000, young: 0 });
  const width = Number(output.tracks.match(/class="climate-range"[^>]*width="([^"]+)"/)[1]);
  assert.ok(Math.abs(width - 0.001) < 1e-8);
  assert.equal(output.buttons, '');
  assert.doesNotMatch(output.tracks, /data-climate-boundary|data-climate-continuation/);
});

test('non-overlapping climate types share a compact row, including touching endpoints', () => {
  const output = renderIntervals([
    { id: 'long', title: '冰室', start: 1000, end: 700, kind: 'icehouse', lane: 0 },
    { id: 'ice', title: '冰期', start: 700, end: 400, kind: 'glacial', lane: 1 },
    { id: 'warm', title: '间冰期', start: 400, end: 0, kind: 'interglacial', lane: 2 }
  ], { old: 1000, young: 0 });
  assert.deepEqual(bars(output).map(bar => bar.row), [0, 0, 0]);
  assert.equal(output.height, 330);
  assert.equal((output.tracks.match(/data-climate-row=/g) || []).length, 1);
  assert.doesNotMatch(output.tracks, />[长冰温变]<\/text>/);
});

test('nested and overlapping visible intervals never share a row or overlap vertically', () => {
  const intervals = [
    { id: 'outer', title: '长期背景', start: 1000, end: 0, kind: 'icehouse' },
    { id: 'a', title: '阶段甲', start: 900, end: 600, kind: 'glacial' },
    { id: 'b', title: '阶段乙', start: 800, end: 500, kind: 'cold' },
    { id: 'c', title: '阶段丙', start: 600, end: 300, kind: 'interglacial' },
    { id: 'd', title: '阶段丁', start: 300, end: 0, kind: 'glacial' }
  ];
  const output = renderIntervals(intervals, { old: 1000, young: 0 });
  const plotted = bars(output);
  assert.equal(new Set(plotted.map(bar => bar.row)).size, 3);
  assert.equal(output.height, 378);
  plotted.forEach((a, index) => {
    assert.equal(a.height, 20);
    assert.equal(a.y, 306 + a.row * 24);
    for (const b of plotted.slice(index + 1)) {
      if (a.row === b.row) assert.ok(a.x + a.width <= b.x + 1e-8 || b.x + b.width <= a.x + 1e-8);
      else assert.ok(Math.abs(a.y - b.y) >= 24);
    }
  });
});

test('zooming out of nested climates removes unused rows without changing any time projection', () => {
  const intervals = realIntervals();
  const narrow = renderIntervals(intervals, { old: 760000000, young: 660000000 });
  assert.equal(bars(narrow).length, 1);
  assert.equal(narrow.height, 330);
  const recent = renderIntervals(intervals, { old: 23640, young: 18360 });
  assert.equal(new Set(bars(recent).map(bar => bar.row)).size, 4);
  assert.equal(recent.height, 402);

  for (const view of [{ old: 13800000000, young: 0 }, { old: 760000000, young: 630000000 }, { old: 150000, young: 0 }, { old: 23640, young: 18360 }, { old: 10000, young: 0 }]) {
    for (const plot of [240, 600, 1000]) {
      const output = renderIntervals(intervals, view, plot);
      const plotted = bars(output);
      for (const bar of plotted) {
        const expected = scale.projectInterval(intervals.find(interval => interval.id === bar.id), view, plot);
        assert.ok(Math.abs(bar.x - (38 + expected.x)) < 1e-7);
        assert.ok(Math.abs(bar.width - expected.width) < 1e-7);
        assert.equal(bar.height, 20);
      }
      for (let a = 0; a < plotted.length; a++) for (let b = a + 1; b < plotted.length; b++) {
        if (plotted[a].row === plotted[b].row) assert.ok(plotted[a].x + plotted[a].width <= plotted[b].x + 1e-7 || plotted[b].x + plotted[b].width <= plotted[a].x + 1e-7);
      }
    }
  }
});

test('a view without climate intervals has one compact message and no empty tracks', () => {
  const output = renderIntervals(realIntervals(), { old: 13800000000, young: 10000000000 });
  assert.equal(output.height, 320);
  assert.equal(bars(output).length, 0);
  assert.equal(output.buttons, '');
  assert.equal(output.shade, '');
  assert.doesNotMatch(output.tracks, /<line|data-climate-row/);
  assert.equal((output.tracks.match(/<text /g) || []).length, 1);
  assert.match(output.tracks, /当前视窗暂无已收录气候区间/);
});

test('cosmic-scale short intervals are collapsed by default and do not create empty rows', () => {
  const output = renderIntervals(realIntervals(), { old: 13800000000, young: 0 }, 1000, { selectedId: null });
  assert.deepEqual(bars(output).map(bar => bar.id), ['huronian']);
  assert.equal(output.height, 330);
  assert.equal(output.shortToggle.hidden, false);
  assert.equal(output.shortToggle.textContent, '展开短区间（11）');
  assert.equal(output.shortToggle.attributes['aria-expanded'], 'false');
  assert.doesNotMatch(output.tracks, /data-climate="(?:antarctic|quaternary|last-glacial)"/);
});

test('an all-short view distinguishes collapsed data from a genuinely empty time window', () => {
  const output = renderIntervals(realIntervals(), { old: 13800000000, young: 0 }, 240, { selectedId: null });
  assert.equal(output.height, 320);
  assert.equal(bars(output).length, 0);
  assert.doesNotMatch(output.tracks, /<line|当前视窗暂无/);
  assert.match(output.tracks, /12 段短区间已收起，可展开查看/);
  assert.equal(output.shortToggle.textContent, '展开短区间（12）');

  const empty = renderIntervals(realIntervals(), { old: 13800000000, young: 10000000000 }, 240, { selectedId: null });
  assert.match(empty.tracks, /当前视窗暂无已收录气候区间/);
  assert.equal(empty.shortToggle.hidden, true);
});

test('expansion reveals every short interval at its actual width and selected tiny intervals always remain visible', () => {
  const intervals = realIntervals(), view = { old: 13800000000, young: 0 };
  const expanded = renderIntervals(intervals, view, 1000, { selectedId: null, expanded: true });
  assert.equal(bars(expanded).length, intervals.length);
  assert.equal(expanded.height, 402);
  assert.equal(expanded.shortToggle.textContent, '收起短区间（11）');
  for (const bar of bars(expanded)) {
    const expected = scale.projectInterval(intervals.find(interval => interval.id === bar.id), view, 1000);
    assert.ok(Math.abs(bar.width - expected.width) < 1e-8);
  }
  assert.ok(bars(expanded).find(bar => bar.id === 'holocene').width < 0.001);

  const selected = renderIntervals(intervals, view, 240, { selectedId: 'holocene' });
  assert.deepEqual(bars(selected).map(bar => bar.id), ['holocene']);
  assert.equal(selected.height, 330);
  assert.ok(bars(selected)[0].width < 0.001);
  assert.equal(selected.shortToggle.textContent, '展开短区间（11）');
});

test('the short-interval control expands and collapses while all intervals stay available in the menu', () => {
  const element = () => ({
    innerHTML: '', attributes: {}, setAttribute(name, value) { this.attributes[name] = value; },
    querySelector(selector) { this.children ||= {}; return this.children[selector] ||= element(); }
  });
  const Climate = loadClimate({}, { createElement: element });
  const intervals = realIntervals();
  let manualCount = 0, output;
  const timeline = { view: { old: 13800000000, young: 0 }, stage: { before() {} }, root: { append() {} }, onManual() { manualCount++; } };
  const instance = new Climate(timeline, { intervals }, () => {});
  timeline.render = () => { output = instance.render({ pad: 38, plot: 1000, width: 1076 }); };
  timeline.render();
  const control = instance.controls.querySelector('#climate-short-toggle');
  assert.equal(bars(output).length, 1);
  control.onclick();
  assert.equal(bars(output).length, 12);
  assert.equal(control.attributes['aria-expanded'], 'true');
  control.onclick();
  assert.equal(bars(output).length, 1);
  assert.equal(control.attributes['aria-expanded'], 'false');
  assert.equal(manualCount, 2);
  for (const interval of intervals) assert.ok(instance.panel.innerHTML.includes(`value="${interval.id}"`));
  assert.match(instance.panel.innerHTML, /过短的区间默认收起/);
});

test('bar labels are either complete or omitted, while full names stay in accessible text', () => {
  const interval = { id: 'long-name', title: '晚古生代大冰期主要阶段', start: 900, end: 800 };
  const narrow = renderInterval(interval, { old: 1000, young: 0 });
  assert.match(narrow.buttons, /aria-label="晚古生代大冰期主要阶段/);
  assert.match(narrow.buttons, /aria-pressed="true"><\/button>/);
  const wide = renderInterval(interval, { old: 950, young: 750 });
  assert.match(wide.buttons, />晚古生代大冰期主要阶段<\/button>/);
});

test('the legend retains complete category names instead of single-character row abbreviations', () => {
  const element = () => ({
    innerHTML: '', setAttribute() {},
    querySelector(selector) { this.children ||= {}; return this.children[selector] ||= element(); }
  });
  const Climate = loadClimate({}, { createElement: element });
  const instance = new Climate({ stage: { before() {} }, root: { append() {} } }, { intervals: [] }, () => {});
  for (const label of ['长期冰室 / 冰川旋回', '冰期 / 冰川扩张', '间冰期', '短暂冷事件']) assert.ok(instance.controls.innerHTML.includes(label));
  assert.match(instance.controls.innerHTML, /aria-label="气候区间颜色图例"/);
});

test('life context is visible without new emergence events, evidence is collapsed, and navigation preserves the view', () => {
  const Climate = loadClimate({ ice: {
    world: '这一时期已有多种生命。', residents: [{ name: '存续的生物', description: '它们早于本段出现。', source: 'https://example.org/resident' }],
    change: '环境变化改变了生境。', beforeId: 'before', afterId: 'after',
    sources: [{ title: '生命背景研究', url: 'https://example.org/evidence', note: '记录存续生物。' }]
  } });
  const buttons = [{ dataset: { climateEvent: 'before' } }, { dataset: { climateEvent: 'after' } }];
  const detail = { innerHTML: '', querySelectorAll: () => buttons };
  const focus = {};
  const calls = [];
  const instance = Object.create(Climate.prototype);
  Object.assign(instance, {
    selected: { id: 'ice', title: '冰期', start: 1000, end: 100, kind: 'glacial', detail: '气候背景。', onset: '可见的进入标志。', evidence: '年代证据。', source: 'https://example.org/climate' },
    timeline: { view: { old: 1000, young: 100 }, allEvents: [
      { id: 'before', title: '更早的生命', yearsAgo: 1200, date: '1200 年前', category: 'life' },
      { id: 'after', title: '更晚的生命', yearsAgo: 50, date: '50 年前', category: 'life' }
    ], onRelatedEvent: (id, options) => calls.push({ id, ...options }) },
    panel: { querySelector: selector => selector === '#climate-detail' ? detail : focus }
  });
  instance.drawDetail();
  assert.match(detail.innerHTML, /<h5>当时的生命<\/h5>/);
  assert.match(detail.innerHTML, /<strong>存续的生物<\/strong>/);
  assert.ok(detail.innerHTML.indexOf('可见的进入标志') < detail.innerHTML.indexOf('<details'));
  assert.ok(detail.innerHTML.indexOf('这一时期已有多种生命') < detail.innerHTML.indexOf('<details'));
  assert.match(detail.innerHTML, /<details class="evidence-disclosure"><summary>证据与年代依据<\/summary>/);
  assert.doesNotMatch(detail.innerHTML, /本段的新出现记录/);
  assert.match(detail.innerHTML, /时间重合本身不能证明/);
  buttons.forEach(button => button.onclick());
  assert.deepEqual(calls, [{ id: 'before', preserveView: true }, { id: 'after', preserveView: true }]);
});
