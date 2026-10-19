/* Linear timeline math. All ages and view bounds are years before the present. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeepTimeScale = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function limits(domainOld, minSpan) {
    if (!Number.isFinite(domainOld) || domainOld <= 0) {
      throw new RangeError('domainOld must be a positive number of years.');
    }
    if (!Number.isFinite(minSpan) || minSpan <= 0) {
      throw new RangeError('minSpan must be a positive number of years.');
    }
    return { domainOld, minSpan: Math.min(minSpan, domainOld) };
  }

  function normalizeView(view, domainOld, minSpan = 1000) {
    const bounds = limits(domainOld, minSpan);
    const a = Number.isFinite(view && view.old) ? view.old : domainOld;
    const b = Number.isFinite(view && view.young) ? view.young : 0;
    const older = Math.max(a, b);
    const younger = Math.min(a, b);
    const span = clamp(older - younger, bounds.minSpan, domainOld);
    // Shift an out-of-bounds window instead of truncating its time span.
    const center = younger + (older - younger) / 2;
    const old = clamp(center + span / 2, span, domainOld);
    return { old, young: Math.max(0, old - span) };
  }

  function xFor(age, view, width) {
    return (view.old - age) / (view.old - view.young) * width;
  }

  function ageAt(x, view, width) {
    return view.old - x / width * (view.old - view.young);
  }

  function zoomView(view, factor, anchorRatio, domainOld, minSpan = 1000) {
    if (!Number.isFinite(factor) || factor <= 0) {
      throw new RangeError('Zoom factor must be positive; values above 1 zoom in.');
    }
    const current = normalizeView(view, domainOld, minSpan);
    const ratio = clamp(Number.isFinite(anchorRatio) ? anchorRatio : 0.5, 0, 1);
    const span = current.old - current.young;
    const newSpan = clamp(span / factor, Math.min(minSpan, domainOld), domainOld);
    const anchor = current.old - ratio * span;
    const old = anchor + ratio * newSpan;
    return normalizeView({ old, young: old - newSpan }, domainOld, minSpan);
  }

  function panView(view, deltaYears, domainOld, minSpan = 1000) {
    const current = normalizeView(view, domainOld, minSpan);
    const delta = Number.isFinite(deltaYears) ? deltaYears : 0;
    return normalizeView({ old: current.old + delta, young: current.young + delta }, domainOld, minSpan);
  }

  // Preserve already valid endpoints exactly, including at very large ages.
  function currentView(view, bounds) {
    if (view && Number.isFinite(view.old) && Number.isFinite(view.young) &&
        view.old <= bounds.domainOld && view.young >= 0 &&
        view.old - view.young >= bounds.minSpan) {
      return { old: view.old, young: view.young };
    }
    return normalizeView(view, bounds.domainOld, bounds.minSpan);
  }

  function resizeView(view, edge, age, domainOld, minSpan = 1000) {
    if (edge !== 'old' && edge !== 'young') throw new RangeError('edge must be old or young.');
    const bounds = limits(domainOld, minSpan);
    const current = currentView(view, bounds);
    if (!Number.isFinite(age)) return current;
    if (edge === 'old') {
      let minimumOld = current.young + bounds.minSpan;
      // Rounding must not produce a zero or undersized span near a large age.
      if (minimumOld - current.young < bounds.minSpan) {
        minimumOld = Math.min(domainOld, minimumOld + Number.EPSILON * Math.max(1, Math.abs(minimumOld)));
      }
      return { old: clamp(age, minimumOld, domainOld), young: current.young };
    }
    let maximumYoung = current.old - bounds.minSpan;
    if (current.old - maximumYoung < bounds.minSpan) {
      maximumYoung = Math.max(0, maximumYoung - Number.EPSILON * Math.max(1, Math.abs(maximumYoung)));
    }
    return { old: current.old, young: clamp(age, 0, maximumYoung) };
  }

  function overviewWindow(view, domainOld, width, forceGlobal = false, minSpan = 1000) {
    const bounds = limits(domainOld, minSpan);
    const global = { old: domainOld, young: 0, localized: false };
    if (forceGlobal || !Number.isFinite(width) || width <= 0) return global;
    const current = currentView(view, bounds);
    const span = current.old - current.young;
    // On narrow overviews, a quarter-width selection is already easy to target.
    const threshold = Math.min(80, width / 4);
    const selectedPixels = span / domainOld * width;
    if (selectedPixels >= threshold) return global;
    const expandedSpan = Math.min(domainOld, span * 4);
    const center = current.young + span / 2;
    const old = clamp(center + expandedSpan / 2, expandedSpan, domainOld);
    const local = normalizeView({ old, young: old - expandedSpan }, domainOld, bounds.minSpan);
    return { ...local, localized: local.old < domainOld || local.young > 0 };
  }

  function fitAges(ages, domainOld, minSpan = 1000, padding = 0.18) {
    limits(domainOld, minSpan);
    const values = ages.filter(Number.isFinite).map(age => clamp(age, 0, domainOld));
    if (!values.length) return { old: domainOld, young: 0 };
    const oldest = Math.max(...values);
    const youngest = Math.min(...values);
    const margin = (oldest - youngest) * Math.max(0, Number.isFinite(padding) ? padding : 0.18);
    return normalizeView({ old: oldest + margin, young: youngest - margin }, domainOld, minSpan);
  }

  function ticks(view, width) {
    const span = view.old - view.young;
    if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(span) || span <= 0) {
      return { step: span, ticks: [] };
    }
    const count = Math.max(1, Math.floor(width / 100));
    const target = span / count;
    const magnitude = 10 ** Math.floor(Math.log10(target));
    const fraction = target / magnitude;
    const multiple = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    const step = multiple * magnitude;
    const first = Math.floor(view.old / step);
    const last = Math.ceil(view.young / step);
    const result = [];
    // Integer multiples prevent cumulative drift and work across every zoom level.
    for (let index = first; index >= last; index -= 1) {
      const age = index === 0 ? 0 : index * step;
      result.push({ age, x: xFor(age, view, width) });
    }
    return { step, ticks: result };
  }

  function groupEvents(events, view, width, gap = 32) {
    const threshold = Number.isFinite(gap) ? Math.max(0, gap) : 32;
    const positions = events.map(event => ({
      event,
      age: Number.isFinite(event.yearsAgo) ? event.yearsAgo : event.age
    }))
      .filter(item => Number.isFinite(item.age) && item.age >= view.young && item.age <= view.old)
      .sort((a, b) => b.age - a.age)
      .map(item => ({ ...item, x: xFor(item.age, view, width) }));
    const groups = [];
    let members = [];
    function finishGroup() {
      if (!members.length) return;
      const maxAge = members[0].age;
      const minAge = members[members.length - 1].age;
      const age = maxAge + members.reduce((sum, item) => sum + item.age - maxAge, 0) / members.length;
      groups.push({ events: members.map(item => item.event), age, x: xFor(age, view, width), minAge, maxAge });
    }
    positions.forEach((item, index) => {
      if (index && item.x - positions[index - 1].x > threshold) {
        finishGroup();
        members = [];
      }
      members.push(item);
    });
    finishGroup();
    return groups;
  }

  function projectInterval(interval, view, width) {
    const {start, end} = interval;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start <= end || width <= 0 || view.old <= view.young) return null;
    const old = Math.min(start, view.old), young = Math.max(end, view.young);
    if (old <= young) return null;
    const x = xFor(old, view, width), right = xFor(young, view, width);
    return {x, width:right-x, old, young, clippedOld:start>view.old, clippedYoung:end<view.young};
  }

  return Object.freeze({ normalizeView, xFor, ageAt, zoomView, panView, resizeView, overviewWindow, fitAges, ticks, groupEvents, projectInterval });
});
