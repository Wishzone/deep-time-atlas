(function () {
  'use strict';

  const OLDEST = 130000;
  const TICKS = [130000, 100000, 75000, 50000, 25000, 0];
  let instanceCount = 0;

  function node(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content != null) element.textContent = content;
    return element;
  }

  function formatYears(value) {
    return value >= 10000 ? `${Number((value / 10000).toFixed(2))} 万年` : `${value.toLocaleString('zh-CN')} 年`;
  }

  // Each interval shares one linear scale; labels live outside the plot so a
  // short interval never gains a misleading minimum visual duration.
  window.renderRecentClimate = function (root, items, onFocusRange) {
    if (!root) return null;
    const entries = items.filter(item => Number.isFinite(item.start) && Number.isFinite(item.end));
    const detailId = `recent-climate-detail-${++instanceCount}`;
    root.replaceChildren();
    root.classList.add('climate-scale');

    const caption = node('p', 'climate-scale-caption', '横向距离与时间成正比 · 每行展示一个时间段，点击可在主时间轴中放大');
    root.append(caption);
    const axis = node('div', 'climate-scale-axis');
    axis.setAttribute('aria-hidden', 'true');
    axis.append(node('span', 'climate-axis-label', '距今'));
    const ticks = node('div', 'climate-axis-ticks');
    TICKS.forEach((value, index) => {
      const tick = node('span', `climate-axis-tick${index === 0 ? ' first' : index === TICKS.length - 1 ? ' last' : ''}${index === 2 || index === 4 ? ' secondary' : ''}`, value ? `${value / 10000} 万年` : '今天');
      tick.style.left = `${(OLDEST - value) / OLDEST * 100}%`;
      ticks.append(tick);
    });
    axis.append(ticks, node('span', 'climate-axis-duration', '持续时间'));
    root.append(axis);

    const rows = node('div', 'climate-scale-rows');
    const buttons = new Map();
    const detail = node('div', 'climate-scale-detail');
    detail.id = detailId;
    detail.setAttribute('aria-live', 'polite');
    detail.setAttribute('aria-atomic', 'true');

    function select(id, shouldFocusTimeline) {
      const item = entries.find(entry => entry.id === id);
      if (!item) return;
      buttons.forEach((button, entryId) => {
        const active = entryId === id;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      const label = node('div', 'climate-detail-heading');
      label.append(node('span', 'climate-detail-kicker', '时间段解读'), node('strong', '', item.title));
      const summary = node('p', '', item.summary);
      const source = node('a', 'climate-detail-source', '查看科学依据 ↗');
      source.href = item.source;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.setAttribute('aria-label', `${item.title}：查看科学依据（新窗口）`);
      const notes = node('dl', 'evidence-notes');
      [['进入这一阶段的标志',item.onset]].forEach(([title,text])=>{
        const row=node('div');row.append(node('dt','',title),node('dd','',text||''));notes.append(row);
      });
      const evidence=node('details','evidence-disclosure'),body=node('div','evidence-body');
      body.append(node('p','',item.evidence||''),node('p','',item.detail||''));
      evidence.append(node('summary','','证据与年代依据'),body);
      detail.replaceChildren(label, summary, notes, evidence, source);
      if (shouldFocusTimeline && typeof onFocusRange === 'function') {
        onFocusRange({ old: item.start, young: item.end }, item.id);
      }
    }

    entries.forEach(item => {
      const row = node('button', 'climate-scale-row');
      row.type = 'button';
      row.dataset.climateId = item.id;
      row.setAttribute('aria-controls', detailId);
      row.setAttribute('aria-pressed', 'false');
      row.setAttribute('aria-label', `${item.title}，${item.date}，持续约 ${formatYears(item.start - item.end)}。点击在主时间轴中放大。`);
      const heading = node('span', 'climate-row-label');
      heading.append(node('strong', '', item.title), node('small', '', item.date));
      const track = node('span', 'climate-row-track');
      track.setAttribute('aria-hidden', 'true');
      TICKS.forEach(value => {
        const line = node('i', 'climate-track-grid');
        line.style.left = `${(OLDEST - value) / OLDEST * 100}%`;
        track.append(line);
      });
      const interval = node('span', `climate-interval${item.id === 'holocene' || item.id === 'last-interglacial' ? ' warm' : ''}`);
      interval.style.left = `${(OLDEST - item.start) / OLDEST * 100}%`;
      interval.style.width = `${(item.start - item.end) / OLDEST * 100}%`;
      track.append(interval);
      const duration = node('span', 'climate-row-duration', `约 ${formatYears(item.start - item.end)}`);
      duration.setAttribute('aria-hidden', 'true');
      row.append(heading, track, duration);
      row.addEventListener('click', () => select(item.id, true));
      rows.append(row);
      buttons.set(item.id, row);
    });
    root.append(rows, detail);
    if (entries.length) select(entries[entries.length - 1].id, false);
    return { select: id => select(id, false) };
  };
}());
