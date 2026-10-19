/* Selected climate intervals, in approximate years before the present.
 * Broad envelopes contain multiple advances/retreats; they are not flat temperature records.
 * Intervals may nest. Uncoloured gaps mean "not represented here", not "warm climate".
 * Load after ice-data.js to enrich its chapters without modifying the source file.
 */
(function () {
  'use strict';

  const sources = [
    { title: 'NOAA · 远古冰川与冰期术语', url: 'https://content-drupal.climate.gov/news-features/climate-qa/whats-coldest-earths-ever-been', note: '休伦冰期群及地质证据；归档科普资料。长色带表示事件群，不代表连续同程度冰封。' },
    { title: 'Science Advances · 雪球地球综述', url: 'https://doi.org/10.1126/sciadv.1600983', note: '成冰纪两次主要冰期、放射性测年、低纬度冰川沉积和盖帽碳酸盐岩。' },
    { title: 'Climate of the Past · 晚奥陶世冰川研究', url: 'https://cp.copernicus.org/articles/22/1781/2026/cp-22-1781-2026.html', note: '约 4.45 亿—4.43 亿年前的主要冰盛阶段；同位素信号同时受冰量与温度影响。' },
    { title: 'Nature Communications · 古生代与新生代冰室', url: 'https://www.nature.com/articles/s41467-025-64238-9', note: '晚古生代大冰期主要阶段及多尺度冰川、气候和碳循环变化。' },
    { title: 'Climate of the Past · 始新世—渐新世转变综述', url: 'https://cp.copernicus.org/articles/17/269/2021/', note: '约 3400 万年前的南极大规模冰盖增长，以及海陆代用指标；转变有持续过程。' },
    { title: '国际地层委员会 · 第四纪界线', url: 'https://quaternary.stratigraphy.org/major-divisions', note: '第四纪和全新世的正式界线。全新世 11,700 年使用公元 2000 年基准，不等于逐年变化的“距今年数”。' },
    { title: '美国国家公园管理局 · 第四纪', url: 'https://www.nps.gov/articles/000/quaternary-period.htm', note: '第四纪的冰期—间冰期交替，以及目前的全新世。' },
    { title: 'IPCC AR6 · 古气候参考时段', url: 'https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-2/', note: '末次间冰期约 129—116 ka，末次盛冰期约 23—19 ka；均为参考时段。' },
    { title: 'Journal of Climate · 末次冰期冰盖生长', url: 'https://journals.ametsoc.org/view/journals/clim/28/23/jcli-d-15-0044.1.xml', note: '约 115 ka 的冰期开始及其后冰量分阶段增长、间歇退缩；冰盛期仅是其中一部分。' },
    { title: 'Climate of the Past · 末次冰期开始', url: 'https://cp.copernicus.org/articles/17/397/2021/', note: '约 120—115 ka 的冰盖发展过程，说明开始不是全球统一的一瞬。' },
    { title: 'PNAS · 新仙女木年代与区域响应', url: 'https://doi.org/10.1073/pnas.2007869117', note: '高精度石笋和冰芯记录；不同气候区的开始、结束及变化方向存在差异。' }
  ];

  const intervals = [
    {
      id: 'huronian', title: '休伦冰期群', shortTitle: '休伦冰期群',
      start: 2400000000, end: 2100000000, kind: 'icehouse', lane: 0, approximate: true,
      onset: '古元古代地层中反复出现冰川沉积，记录了广泛冰川作用的开始；不是一个全球同步的瞬时界线。',
      detail: '约 24 亿—21 亿年前是一组冰川事件的概略范围。多次冰进之间存在非冰期，因此这条长色带不表示地球连续冰封三亿年。大氧化事件与这一时期相近，大气组成变化可能参与降温；事件对应关系、范围和机制仍有不确定性。',
      evidence: '冰川搬运的巨砾、落石与古老冰川沉积层，配合岩层关系和测年，帮助识别冰进；这些地质记录不能直接给出一条连续的全球温度曲线。',
      source: sources[0].url, eventIds: ['huronian']
    },
    {
      id: 'sturtian', title: '斯图尔特冰期', shortTitle: '斯图尔特',
      start: 717000000, end: 660000000, kind: 'glacial', lane: 1, approximate: true,
      onset: '约 7.17 亿年前开始出现广泛冰川沉积；火山岩与沉积物的放射性测年约束其开始。',
      detail: '成冰纪较早的一次主要冰期，约持续五千多万年，冰川曾抵达低纬度海平面附近。色带表示一次长期冰川状态，内部冰缘和沉积环境仍可变化。终止年代近似取 6.60 亿年前；不同测年研究会有小幅差异。',
      evidence: '冰川杂砾岩、冰筏落石、古地磁提供的古纬度，以及铀—铅和铼—锇测年共同支持广泛冰川作用；“雪球”海洋的具体覆盖方式仍需结合模型研究。',
      source: sources[1].url, eventIds: ['sturtian']
    },
    {
      id: 'marinoan', title: '马里诺冰期', shortTitle: '马里诺',
      start: 650000000, end: 635000000, kind: 'glacial', lane: 1, approximate: true,
      onset: '斯图尔特冰期结束并经历一段非冰期后，低纬度冰川再次发展；开始时间约束明显弱于结束时间。',
      detail: '图上约 6.50 亿年前的左边界是概略绘图值，不能视为精确的冰期开始。综述将其开始约束在约 6.50 亿—6.39 亿年前之间，终止约为 6.35 亿年前。两次成冰纪冰期分别显示，避免把整个成冰纪画成不间断冰封。',
      evidence: '低纬度冰川沉积及夹层火山灰中的锆石测年提供年代约束；冰川层之上的盖帽碳酸盐岩记录了退冰后显著的海洋环境变化。',
      source: sources[1].url, eventIds: ['marinoan']
    },
    {
      id: 'ordovician', title: '晚奥陶世主要冰盛阶段', shortTitle: '晚奥陶世',
      start: 445000000, end: 443000000, kind: 'glacial', lane: 1, approximate: true,
      onset: '赫南特期附近，冈瓦纳大陆冰盖显著扩张，伴随海平面下降和海洋环境变化。',
      detail: '约 4.45 亿—4.43 亿年前表示晚奥陶世的主要冰盛阶段，不囊括更早开始的长期冷却，也不代表所有地区同步结冰。冰盖进退改变浅海环境，与奥陶纪末灭绝相伴，不能仅凭一个气候因素解释全部生物变化。',
      evidence: '冈瓦纳冰川地质记录、海平面变化和海洋化石氧同位素相互印证。氧同位素变化同时受到冰量和水温影响，不能直接等同为某个固定降温幅度。',
      source: sources[2].url, eventIds: ['ordovician-ice']
    },
    {
      id: 'paleozoic', title: '晚古生代大冰期 · 主要阶段', shortTitle: '晚古生代冰室',
      start: 340000000, end: 280000000, kind: 'icehouse', lane: 0, approximate: true,
      onset: '石炭纪期间南方高纬度大陆的冰川活动加强，逐步形成反复扩张和退缩的冰室气候。',
      detail: '主要阶段约 3.4 亿—2.8 亿年前，跨越石炭纪与二叠纪。它包含多轮冰期与间冰期；高纬度冰盖可与低纬度森林同时存在。不同地区的冰川记录及采用的定义会给出更宽或更窄的起止范围，因此色带只作主要阶段概览。',
      evidence: '冰川沉积和海平面升降记录指示冰量变化；沉积旋回、植被化石及碳同位素帮助重建气候与碳循环，不能据此假定整段时期同样寒冷。',
      source: sources[3].url, eventIds: ['late-paleozoic-ice']
    },
    {
      id: 'antarctic', title: '新生代冰室 · 南极大冰盖', shortTitle: '新生代冰室',
      start: 34000000, end: 0, kind: 'icehouse', lane: 0, approximate: true,
      onset: '约 3400 万年前的始新世—渐新世转变中，南极大冰盖显著增长，海洋降温；这是持续一段时间的转变。',
      detail: '这条延续至今的背景色带表示地球进入长期存在大规模极地冰盖的状态，不表示所有地区都冰冻。南极冰盖此后有多次扩张与退缩；更晚的第四纪旋回、末次冰期和今天的全新世间冰期，都包含在这一更大尺度的背景中。',
      evidence: '深海底栖有孔虫氧同位素、独立温度指标、海平面及南极近岸沉积共同记录转变；氧同位素信号包含降温和陆地冰量增长两部分。',
      source: sources[4].url, eventIds: ['antarctic-ice']
    },
    {
      id: 'quaternary', title: '第四纪冰川旋回', shortTitle: '第四纪旋回',
      start: 2580000, end: 0, kind: 'icehouse', lane: 0, approximate: true,
      onset: '258 万年前是第四纪的正式地层起点。北半球冰川加强是跨越这一界线附近的过程，而非所有冰盖在当天同时出现。',
      detail: '第四纪是新生代冰室的较晚一段，包含许多冰期和间冰期。较冷的冰期中冰盖较大，较暖的间冰期中冰盖较小但未全部消失。这里选出少数代表事件，未画出的空白不意味着当时温暖，也不意味着没有其他冰川旋回。',
      evidence: '海洋沉积物中的氧同位素旋回、冰芯、冰碛和其他冰川地貌记录反复进退；地层界线由指定剖面建立，不等同于全球温度阈值。',
      source: sources[5].url, eventIds: ['quaternary']
    },
    {
      id: 'last-interglacial', title: '末次间冰期', shortTitle: '末次间冰期',
      start: 129000, end: 116000, kind: 'interglacial', lane: 2, approximate: true,
      onset: '倒数第二次冰期之后，冰盖退缩、海平面上升，约 12.9 万年前进入主要温暖阶段。',
      detail: '采用 IPCC 约 12.9 万—11.6 万年前的参考范围，常与海洋同位素阶段 MIS 5e 联系。间冰期表示较小冰量和较暖气候，不表示极地完全无冰。各地区的升温与降温并不严格同步，不能把所有海洋同位素阶段直接当作气候间冰期。',
      evidence: '海洋沉积、冰芯、珊瑚和古海岸线等记录共同约束温度、冰量与海平面；不同指标与地区会给出略有差别的边界。',
      source: sources[7].url, eventIds: ['last-interglacial']
    },
    {
      id: 'last-glacial', title: '末次冰期', shortTitle: '末次冰期',
      start: 115000, end: 11700, kind: 'glacial', lane: 1, approximate: true,
      onset: '末次间冰期之后，北半球夏季日照变化有利于积雪保存，北美和欧亚冰盖逐步发展。',
      detail: '约 11.5 万—1.17 万年前是便于阅读的近似范围。冰期开始是一段过程，常约记作 11.5 万—11.6 万年前，并非全球统一开关。内部包含多次较冷和较暖阶段；末次盛冰期、新仙女木事件都嵌套于其中，退冰也不意味着立即到达全新世。',
      evidence: '冰川地貌、海洋沉积及海平面记录显示冰量分阶段增加，冰芯显示内部多次快速冷暖变化；由多类记录拼合而非单一温度阈值确定。',
      source: sources[8].url, eventIds: ['last-glacial']
    },
    {
      id: 'last-glacial-maximum', title: '末次盛冰期', shortTitle: '末次盛冰期',
      start: 23000, end: 19000, kind: 'glacial', lane: 1, approximate: true,
      onset: '末次冰期中，北美和欧亚大陆冰盖接近最大规模，全球海平面降至低位。',
      detail: '采用 IPCC 约 2.3 万—1.9 万年前的参考时段，常以约 2.1 万年前代表。它只占末次冰期的一部分；不同冰盖到达最大范围的时间并不完全相同。之后冰量总体减少，退冰过程仍包含波动和短暂回冷。',
      evidence: '冰盖边缘的冰碛与暴露年龄、低海平面地质记录以及海洋和冰芯指标共同约束最大冰量附近的时段。',
      source: sources[7].url, eventIds: ['last-glacial-maximum']
    },
    {
      id: 'younger-dryas', title: '新仙女木冷事件', shortTitle: '新仙女木',
      start: 12900, end: 11700, kind: 'cold', lane: 2, approximate: true,
      onset: '退冰和总体升温过程中，北大西洋高纬度地区约 1.29 万年前再次显著变冷。',
      detail: '约 1.29 万—1.17 万年前是常用概略范围，结束年代因地区和记录而略有不同。这是末次退冰过程中的冷事件，不是又一次独立的全球大冰期。南北半球响应的时间和方向有差别，不能把北大西洋降温画成全球同步降温。',
      evidence: '格陵兰冰芯以及精确测年的石笋氧同位素记录揭示快速转变，并用于比较北大西洋、亚洲季风区与南半球变化的先后。',
      source: sources[10].url, eventIds: ['younger-dryas']
    },
    {
      id: 'holocene', title: '全新世间冰期 · 至今', shortTitle: '全新世间冰期',
      start: 11700, end: 0, kind: 'interglacial', lane: 2, approximate: true,
      onset: '格陵兰冰芯记录的快速转暖标志末次冷阶段结束，进入全新世；这也是正式地层界线的依据。',
      detail: '现在属于全新世间冰期，同时处于第四纪和更长的新生代冰室之内。南极、格陵兰大冰盖仍然存在。正式起点是公元 2000 年之前 11,700 年，页面用约 1.17 万年前作尺度示意；间冰期内部也会有冷暖波动，并非温度恒定。',
      evidence: 'NGRIP2 冰芯 1492.45 米深处的氘盈余突变及其他化学指标共同定义界线，年龄由冰芯年层计数约束；它不是按照冰盖完全消失来定义。',
      source: sources[5].url, eventIds: ['holocene', 'present']
    }
  ];

  window.CLIMATE_DATA = { intervals, sources };

  const ice = window.ICE_DATA;
  if (!ice) return;
  const byId = new Map(intervals.map(item => [item.id, item]));
  const enrich = item => {
    const interval = byId.get(item.id);
    if (!interval) return;
    Object.assign(item, { onset: interval.onset, evidence: interval.evidence, detail: interval.detail });
  };
  (ice.chapters || []).forEach(enrich);
  (ice.recent || []).forEach(enrich);

  const cryogenian = (ice.chapters || []).find(item => item.id === 'cryogenian');
  if (cryogenian) Object.assign(cryogenian, {
    onset: '约 7.17 亿年前开始斯图尔特冰期；退冰并经历一段非冰期后，再次进入马里诺冰期。',
    evidence: '低纬度冰川沉积、冰筏落石、古地磁及放射性测年共同约束两次事件；退冰后的盖帽碳酸盐岩记录环境剧变。',
    detail: '斯图尔特约 7.17 亿—6.60 亿年前，马里诺约 6.50 亿—6.35 亿年前，两者之间有非冰期。马里诺开始时间尤其不确定：约 6.50 亿年前是概略值，而非精确边界。“雪球地球”解释了近全球冰川证据，但开放海水的范围和冰盖变化仍在研究；整个成冰纪不能视为一次连续冰封。'
  });

  const known = new Set((ice.sources || []).map(item => item.url));
  ice.sources = [...(ice.sources || []), ...sources.filter(item => !known.has(item.url))];
})();
