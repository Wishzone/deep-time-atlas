/* Adaptive geological bands. Input dates are Ma; returned ages and view bounds are years ago. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DeepTimeGeology = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DOMAIN_OLD = 13.8e9;
  const MA = 1e6;
  const MIN_CHILD_PIXELS = 80;
  const ERA_COLORS = {
    '古元古代': '#b68b68', '中元古代': '#c09a69', '新元古代': '#c6ad7b',
    '古生代': '#9a976e', '中生代': '#719f8e', '新生代': '#90b4c4'
  };

  function tint(hex, index, count) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const amount = count < 2 ? 0 : (index / (count - 1) - 0.5) * 0.26;
    const channels = hex.slice(1).match(/../g).map(channel => {
      const value = parseInt(channel, 16);
      const adjusted = amount >= 0 ? value + (255 - value) * amount : value * (1 + amount);
      return Math.round(adjusted).toString(16).padStart(2, '0');
    });
    return '#' + channels.join('');
  }

  function assertPartition(children, old, young, label) {
    let cursor = old;
    for (const child of children) {
      if (!Number.isFinite(child.old) || !Number.isFinite(child.young) ||
          child.old <= child.young || child.old !== cursor) {
        throw new RangeError(label + ' must have contiguous, non-overlapping date ranges.');
      }
      cursor = child.young;
    }
    if (cursor !== young) throw new RangeError(label + ' must cover its complete parent range.');
  }

  function periodNodes(eon) {
    const periods = (eon.periods || []).slice().sort((a, b) => b.start - a.start);
    return periods.map((period, index) => {
      const color = period.color || tint(ERA_COLORS[period.era] || eon.color, index, periods.length);
      const node = {
        name: period.name, old: period.start * MA, young: period.end * MA,
        color, level: eon.id === 'archean' ? 'era' : 'period', era: period.era
      };
      // These two epoch boundaries share the site's existing Quaternary baseline.
      if (period.name === '第四纪' && node.old === 2.58e6 && node.young === 0) {
        node.children = [
          { name: '更新世', old: node.old, young: 11700, color: '#527f98', level: 'epoch' },
          { name: '全新世', old: 11700, young: 0, color: '#adc6a1', level: 'epoch' }
        ];
      }
      return node;
    });
  }

  function eonNode(eon) {
    const node = {
      name: eon.name, old: eon.start * MA, young: eon.end * MA,
      color: eon.color, level: 'eon'
    };
    const periods = periodNodes(eon);
    if (!periods.length) return node;
    assertPartition(periods, node.old, node.young, eon.name);

    // Archean children are already eras; their `era` field names the parent eon.
    // Only consecutive, genuinely intermediate era groups become extra nodes.
    const groups = [];
    for (const period of periods) {
      const canGroup = period.era && period.era !== eon.name && period.era !== period.name;
      const previous = groups[groups.length - 1];
      if (canGroup && previous && previous.groupName === period.era) {
        previous.children.push(period);
        previous.young = period.young;
      } else if (canGroup) {
        groups.push({
          name: period.era, old: period.old, young: period.young,
          color: ERA_COLORS[period.era] || eon.color, level: 'era',
          groupName: period.era, children: [period]
        });
      } else groups.push(period);
    }
    node.children = groups;
    return node;
  }

  function visibleYears(node, view) {
    return Math.max(0, Math.min(node.old, view.old) - Math.max(node.young, view.young));
  }

  /**
   * Return visible bands in oldest-to-youngest order, preserving real boundaries.
   * The caller clips these rectangles to the view; returned nodes are NOT clipped.
   * Each branch descends independently when its visible children average >= 80 px.
   * A window inside a single child descends directly, even at an eon boundary.
   * Narrow children stay in the partition; callers may suppress only their labels.
   */
  function bands(eons, view, plotWidth) {
    if (!Array.isArray(eons) || !eons.length) throw new TypeError('eons must be a non-empty array.');
    if (!view || !Number.isFinite(view.old) || !Number.isFinite(view.young) || view.old <= view.young) {
      throw new RangeError('view requires finite old > young ages in years.');
    }
    if (!Number.isFinite(plotWidth) || plotWidth <= 0) throw new RangeError('plotWidth must be positive.');

    const roots = eons.slice().sort((a, b) => b.start - a.start).map(eonNode);
    if (roots[0].old > DOMAIN_OLD || roots[roots.length - 1].young !== 0) {
      throw new RangeError('eons must fit inside the 13.8 Ga domain and end at the present.');
    }
    assertPartition(roots, roots[0].old, 0, 'eons');
    if (roots[0].old < DOMAIN_OLD) roots.unshift({
      name: '冥古宙之前', old: DOMAIN_OLD, young: roots[0].old,
      color: '#747ca6', level: 'cosmos'
    });

    const result = [];
    const pixelsPerYear = plotWidth / (view.old - view.young);
    function visit(node) {
      const visible = visibleYears(node, view);
      if (!visible) return;
      const children = (node.children || []).filter(child => visibleYears(child, view) > 0);
      const shouldDescend = children.length === 1 ||
        (children.length > 1 && visible * pixelsPerYear / children.length >= MIN_CHILD_PIXELS);
      if (shouldDescend) children.forEach(visit);
      else result.push({ name: node.name, old: node.old, young: node.young, color: node.color, level: node.level });
    }
    roots.forEach(visit);
    return result;
  }

  return { bands };
});
