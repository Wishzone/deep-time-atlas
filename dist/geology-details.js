/* Load after data.js. Descriptions supplement, but never change, the site's ICS 2024/12 ages. */
(() => {
  'use strict';
  const data = window.DEEP_TIME_DATA;
  if (!data) throw new Error('geology-details.js requires data.js first');
  const register = 'https://stratigraphy.org/gssps/';
  const changelog = 'https://stratigraphy.org/ICSchart/ChangeLog2012-2026.txt';
  const eonDetails = {
    hadean: {
      onset: '采用太阳系最早固体物质的放射性测年作为时间起点：4567.30 ± 0.16 Ma，年代表取整为 4567 Ma。',
      boundaryType: '正式数值界线 GSSA（2022 年批准）',
      evidence: '依据原始陨石中早期物质的铅同位素定年，不是在地球露头中打下一枚金钉子，也不是把地球形成精确到某一天。地球约 4540 Ma 的年龄与这个更早的时间尺度起点要区分。',
      detail: '太阳系早期物质逐渐聚集，地球在这一时期形成并经历撞击、内部圈层分异和早期地壳演化。月球形成也属于这段早期历史，但并不定义冥古宙的开始。网页色带从地球形成约 4540 Ma 起绘制，年代制度本身的起点则为 4567 Ma。',
      source: 'https://stratigraphy.org/news/143'
    },
    archean: {
      onset: '以加拿大阿卡斯塔片麻岩中一组最古老锆石的铀—铅年龄，确定 4031 ± 3 Ma 的数值界线。',
      boundaryType: '正式数值界线 GSSA（2023 年批准）',
      evidence: '这条界线有具体古老岩石的测年依据，但正式形式仍是 GSSA，不是沉积剖面中的 GSSP。2023 年它取代了早先约 4000 Ma 的非正式数值；发现更古老单颗锆石，也不等于自动改变这条界线。',
      detail: '太古宙保存了地球早期地壳与微生物活动的重要记录，世界仍与今天充满动植物的环境相去甚远。4031 Ma 是地质时间尺度选定的开端，不表示地壳或生命恰好在那时首次出现。下方四个分段是“代”，它们的界线制度也并不完全相同。',
      source: register + '#archean'
    },
    proterozoic: {
      onset: '跨过 2500 Ma（25 亿年前）这一约定数值，便进入元古宙，同时进入古元古代与成铁纪。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '元古宙底界目前按数值年龄划定；大氧化事件约在其后开始，不能把“大气突然含氧”当成 2500 Ma 的正式界标。岩石的测年结果和地层关系共同帮助定位其年代。',
      detail: '漫长的元古宙见证大气氧化、复杂细胞与多细胞生命的演化，以及成冰纪的大规模冰川事件。它内部大多数早期分段采用数值界线；较晚的埃迪卡拉纪则已经使用岩层中的正式金钉子。理解这种区别，才能把“时代里发生什么”与“时代从哪里开始”分开。',
      source: register + '#proterozoic'
    },
    phanerozoic: {
      onset: '与寒武纪共用加拿大纽芬兰 Fortune Head 剖面的金钉子，以遗迹化石 Treptichnus pedum（旧名 Trichophycus pedum）的当地首次出现层位为识别标志。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '定义落在 Chapel Island 组第二段底部以上 2.4 米的固定岩层点；538.8 Ma 是对该界线的年龄估计。这个化石记录动物在沉积物中的活动，不代表第一种生命或第一种动物诞生。',
      detail: '显生宙从寒武纪延续到今天，包含古生代、中生代和新生代，化石记录比更古老的时代丰富得多。动物多样化、登陆、大灭绝与恢复共同塑造了这段历史。“显生”并不表示此前没有生命，只是可识别的化石世界更加丰富。',
      source: 'https://stratigraphy.org/gssps/fortunian'
    }
  };

  const periodDetails = {
    '始太古代': {
      onset: '与太古宙共用 4031 ± 3 Ma 的开端，依据阿卡斯塔片麻岩中最古老一组锆石的铀—铅年龄。',
      boundaryType: '正式数值界线 GSSA（2023 年批准）',
      evidence: '有岩石测年依据的数值界线，不等同于以岩层层位定义的 GSSP；早先常见的 4000 Ma 已被替代。不能用“海洋形成”或“生命出现”替代这项定义。',
      detail: '这是太古宙最早的一个代，保存至今的岩石非常稀少，而且常经历变质与改造。研究者需要区分矿物结晶、岩石形成和后来变质等不同年龄，才能重建早期地球。页面保留 ICS 2024/12 的 4031—3600 Ma 范围。',
      source: register + '#archean'
    },
    '古太古代': {
      onset: '以 3600 Ma（36 亿年前）这一数值作为开始，没有指定某种生物首次出现的层位。',
      boundaryType: '数值年龄划分；ICS 名录列为拟议（Proposed）',
      evidence: 'ICS 年代表使用这条数值分界，但界线名录仍将其列为拟议而非已经批准的 GSSP。应以可靠测年约束岩石年龄，不能把约 35 亿年前的叠层石当作 36 亿年前的界标。',
      detail: '古太古代包含约 35 亿年前的重要微生物活动记录，包括一些叠层石。它们帮助说明当时已有生命，却不能告诉我们生命恰在这一代开始时诞生。这个分段首先是整理古老岩石与时间的框架。',
      source: register + '#archean'
    },
    '中太古代': {
      onset: '达到 3200 Ma（32 亿年前）的数值界线，即进入中太古代。',
      boundaryType: '数值年龄划分；ICS 名录列为拟议（Proposed）',
      evidence: '未采用全球某次火山喷发、造山运动或化石首现来定义。大陆不同地区的地质变化往往不同步，不能凭当地岩性突变就判定这条全球时间界线。',
      detail: '中太古代跨越约四亿年，是研究早期地壳、海洋及微生物世界的一段窗口。研究对象包括火山岩、沉积岩与它们后来受到的改造，而这些记录的形成并不集中在同一时刻。3200 Ma 的分界帮助比较各地记录，并不意味着地球当时突然换了一种状态。',
      source: register + '#archean'
    },
    '新太古代': {
      onset: '以 2800 Ma（28 亿年前）为数值起点，至 2500 Ma 进入元古宙。',
      boundaryType: '数值年龄划分；ICS 名录列为拟议（Proposed）',
      evidence: '2800 Ma 不是某次全球氧化或大陆拼合事件的正式日期，ICS 名录也未将此界线列为已批准的金钉子。地球环境的变化可以跨越这条人为划定的时间线。',
      detail: '新太古代是太古宙的最后一段，微生物世界和地球表层环境继续演化。随后元古宙早期发生的大氧化事件，需要单独依靠地球化学证据识别。用 2800 Ma 进入新太古代、用 2500 Ma 离开它，并不要求两端都对应一次全球剧变。',
      source: register + '#archean'
    },
    '成铁纪': {
      onset: '正式起点是 2500 Ma 的数值界线，与元古宙、古元古代的开始重合。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '“成铁”这个名称并不要求全球铁矿在同一天开始沉积。铁质沉积和氧化信号属于环境证据；判定这个纪的正式开始，仍以 2500 Ma 为准。',
      detail: '成铁纪覆盖 25 亿—23 亿年前，包含大氧化事件早期的重要地球化学记录。大气氧气积累改变了海洋中的化学反应与微生物生存条件，但这是一段过程。把环境变化与数值界线分开，可以避免将约 24 亿年前的事件误写成 25 亿年前的定义。',
      source: register + '#proterozoic'
    },
    '层侵纪': {
      onset: '以 2300 Ma（23 亿年前）的数值界线开始；并没有全球统一的一层侵入岩作为底界。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '岩浆侵入、冰川沉积或化学变化可以用于重建各地区历史，却不是这条界线本身的定义。数值年龄需要由放射性定年及地层关系进行约束。',
      detail: '层侵纪延续到约 20.5 亿年前，处在古元古代环境转变的漫长阶段。休伦冰期群的部分记录落在这一区间，但不同冰进和退冰阶段不能与整个纪画等号。进入层侵纪的判断依据是年龄跨过 2300 Ma，而不是某处冰川或岩浆突然出现。',
      source: register + '#proterozoic'
    },
    '造山纪': {
      onset: '跨过 2050 Ma（20.5 亿年前）这一正式数值界线，进入造山纪。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '造山活动因地区而异，名称不是“所有山脉在 2050 Ma 同时形成”的意思；目前也没有以某一造山带的岩层点作为全球底界。',
      detail: '造山纪覆盖古元古代中后期的约 2.5 亿年，是比较古老大陆地质历史的时间框架。研究者会分别确定岩浆活动、变质和变形的年代，再把地方事件放入这一框架。这样既能讨论大陆演化，也不会把持续很久的构造过程压缩成一个瞬间。',
      source: register + '#proterozoic'
    },
    '固结纪': {
      onset: '底界采用 1800 Ma（18 亿年前）的约定数值，上界为 1600 Ma。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '没有被批准的化石首现、氧化事件或大陆稳定事件来代替 1800 Ma。名称所暗示的地质特征不能作为全球同步发生的判据。',
      detail: '固结纪是古元古代的最后一个纪，跨越约两亿年。古老大陆内部的岩石与沉积记录，有助于研究此前构造活动后的演化，但各地区经历并不完全相同。这个纪的开始和结束由数值框架规定，而非要求全球大陆同时“固结完成”。',
      source: register + '#proterozoic'
    },
    '盖层纪': {
      onset: '以 1600 Ma（16 亿年前）开始，同时进入中元古代。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '1600 Ma 是本图采用的正式数值底界；不能把某个大陆上沉积盖层的首次出现当作全球统一起点。地方地层的年代仍需独立测定和对比。',
      detail: '盖层纪延续到 14 亿年前，是中元古代的第一段。沉积在古老大陆之上的岩层可以保存海洋与地表环境信息，但其开始沉积的时间因盆地而异。将这些记录放入同一年龄框架，才能比较不同地区的地球历史。',
      source: register + '#proterozoic'
    },
    '延展纪': {
      onset: '底界是 1400 Ma（14 亿年前）的数值界线，并未指定某次全球裂谷或海侵事件。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '研究者用地层关系和测年给地方记录定位，再判断它们是否落在 1400—1200 Ma。仅凭“盆地扩展”或某一种岩石类型，不能确定已经进入延展纪。',
      detail: '延展纪占据中元古代的中间约两亿年。各地岩层记录了不同的盆地演化与沉积环境，世界并不是在 14 亿年前整齐地发生同一种改变。这一分段的作用，是为分散的古老记录提供共同的时间坐标。',
      source: register + '#proterozoic'
    },
    '狭带纪': {
      onset: '以 1200 Ma（12 亿年前）的数值界线进入狭带纪。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '没有用某条变质带、某次大陆碰撞或某种生命的首次出现来正式定义此底界。构造事件可以横跨纪的界线，不能只由名称推算发生时间。',
      detail: '狭带纪是中元古代的最后一个纪，结束于 10 亿年前。研究古老构造带时，需要区分原岩形成、岩石变质和后续抬升等不同事件的年龄。它们可以发生在同一地质分段内，也可以跨越多个分段。',
      source: register + '#proterozoic'
    },
    '拉伸纪': {
      onset: '以 1000 Ma（10 亿年前）的数值界线开始，同时进入新元古代。',
      boundaryType: '正式数值界线 GSSA',
      evidence: '这个底界不是以某次超级大陆裂解为正式界标。它的结束由下一纪的底界决定；目前成冰纪底界使用约 720 Ma 的临时校准年龄，和 1000 Ma 的 GSSA 性质不同。',
      detail: '拉伸纪位于成冰纪大规模冰川事件之前，跨度约 2.8 亿年。它为研究新元古代早期的大陆、海洋和生命记录提供时间框架。不能把“拉伸”解释为全球大陆恰在 10 亿年前同步裂开。',
      source: register + '#proterozoic'
    },
    '成冰纪': {
      onset: '暂以约 720 Ma 开始；目标是选择首轮广泛冰川作用之前、能在全球对比的岩层层位。',
      boundaryType: '临时校准年龄；GSSP 尚未批准，非已批准 GSSA',
      evidence: 'ICS 已撤去旧的正式 GSSA 标记，不能把 720 Ma 写成已批准的金钉子。约 717 Ma 开始的斯图尔特冰期，是纪内的主要事件，而不是与 720 Ma 完全相同的底界。',
      detail: '成冰纪包含斯图尔特和马里诺两次主要冰川事件，中间存在较温暖的间隔。“雪球地球”描述这些极端冰封状态的模型，并不意味着整个成冰纪连续冻结。其结束由埃迪卡拉纪已经批准的岩层界标确定。',
      source: 'https://stratigraphy.org/gssps/cryogenian'
    },
    '埃迪卡拉纪': {
      onset: '以澳大利亚 Enorama Creek 剖面、马里诺冰川沉积上方 Nuccaleena 组盖帽碳酸盐岩的底面开始。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '底界是特定岩层接触面，关联退冰、海平面上升和碳同位素变化；约 635 Ma 是校准年龄。埃迪卡拉生物群后来大量出现，不能拿其首次发现或繁盛作为这个纪的正式起点。',
      detail: '大冰封结束后，地球海洋的化学与沉积环境发生显著变化，盖帽碳酸盐岩留下了重要记录。这个纪较晚时期出现丰富的大型软体生物化石，许多形态与今天的动物很不相同。它是前寒武纪中已经使用正式岩层金钉子的一个重要例子。',
      source: 'https://stratigraphy.org/gssps/ediacaran'
    },
    '寒武纪': {
      onset: '以加拿大 Fortune Head 剖面中 Treptichnus pedum 遗迹化石的当地首次出现层位为标志；金钉子位于 Chapel Island 组第二段底部以上 2.4 米。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '同一岩层点也定义显生宙、古生代和最早的幸运期。化石旧称 Trichophycus pedum；固定点位与 538.8 Ma 的年龄估计应分开理解，后者可以被更精确的测年修订。',
      detail: '寒武纪见证动物形态、硬体结构和海洋食物网迅速多样化，这就是常说的寒武纪生命大爆发。它持续很长时间，并不等于某一天所有动物同时出现。遗迹化石记录动物活动，而更早的埃迪卡拉纪已经存在动物。',
      source: 'https://stratigraphy.org/gssps/fortunian'
    },
    '奥陶纪': {
      onset: '在加拿大纽芬兰 Green Point 剖面第 23 层内，以牙形石 Iapetognathus fluctivagus 的首次出现层位确定底界。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '固定点位位于实测剖面的 101.8 米位置；牙形石、附近笔石及碳同位素记录帮助与其他地区对比。约 486.85 Ma 是界线年龄估计，并非一种动物在全球同步诞生的精确时刻。',
      detail: '奥陶纪的海洋生物继续大规模多样化，后来也留下早期陆生植物的线索。末期发生冰川扩张和大灭绝，但那是本纪接近结束时的事件。正式底界取自较早的牙形石化石层位，不能与末期冰盛阶段混为一谈。',
      source: 'https://stratigraphy.org/gssps/tremadocian'
    },
    '志留纪': {
      onset: '在苏格兰 Dob’s Linn 剖面 Birkhill 页岩组底部以上 1.6 米处，以笔石 Akidograptus ascensus 的首次出现层位开始。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '早期资料曾把界线错误地对应到 Parakidograptus acuminatus 带底部，ICS 已说明这一旧对应不正确。应使用当前的 ascensus 标志与固定层位，而不是笼统写成“冰川消失”。',
      detail: '志留纪处在奥陶纪末生物危机之后，海洋生态系统逐渐恢复，陆地生态系统继续发展。恢复和冰川消退都是持续过程，不会在所有地区同时完成。笔石化石帮助科学家把这些不同地点的记录放进共同的时间顺序。',
      source: 'https://stratigraphy.org/gssps/rhuddanian'
    },
    '泥盆纪': {
      onset: '以捷克 Klonk 剖面第 20 层内、紧邻笔石 Uncinatograptus uniformis 首次出现之下的点位开始。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '这一笔石旧名 Monograptus uniformis；识别底界应结合固定点位与化石序列。419.62 Ma 是本网站采用的 2024/12 校准年龄，不能以鱼类或四足动物的首次出现代替底界。',
      detail: '泥盆纪常因鱼类的丰富演化而受到关注，陆地森林和早期四足脊椎动物也在这一漫长阶段发展。它们并不是一起在泥盆纪起点出现。化石标志负责定位界线，生态变化则讲述这个纪内部的历史。',
      source: 'https://stratigraphy.org/gssps/lochkovian'
    },
    '石炭纪': {
      onset: '沿用法国 La Serre 剖面 E′ 探槽第 89 层底面的正式界标，原设计以牙形石 Siphonodella sulcata 首现为依据。',
      boundaryType: '正式 GSSP；生物地层对比存在已知问题',
      evidence: '后续研究发现相关牙形石已在更低层位出现，ICS 明确标注该 GSSP 的对比不够精确。因此不能把“第 89 层就是该物种最早出现”作为无争议事实，也不能用煤层的出现代替底界。',
      detail: '石炭纪以广阔煤沼森林而闻名，高纬度大陆同时经历晚古生代冰川作用。煤层厚薄和出现时间随地区而变，不是进入石炭纪的统一标志。其底界展示了科学尺度如何在保留既有标准的同时，持续检查并研究标准本身的问题。',
      source: 'https://stratigraphy.org/gssps/tournaisian'
    },
    '二叠纪': {
      onset: '以哈萨克斯坦 Aidaralash Creek 剖面第 19 层底部以上 27 米处、牙形石 Streptognathodus isolatus 的首次出现层位开始。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '牙形石的演化序列为跨地区地层对比提供依据；298.9 Ma 是该固定层位的校准年龄。晚古生代冰川并未在这条线上同时消失，二叠纪末大灭绝更不是它的开始标志。',
      detail: '二叠纪延续了古生代陆地生态系统的发展，气候与大陆环境也在不断改变。晚古生代大冰期的一部分仍落在二叠纪内。人们熟悉的巨大灭绝事件位于它的末尾，之后才进入中生代。',
      source: 'https://stratigraphy.org/gssps/asselian'
    },
    '三叠纪': {
      onset: '以中国浙江长兴煤山 D 剖面第 27c 层底面、牙形石 Hindeodus parvus 的首次出现层位作为开始。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '这一点同时定义三叠纪、中生代和印度期底界，校准年龄约为 251.902 Ma。它位于二叠纪末危机附近，但正式界线不是用恐龙首现或笼统的“灭绝发生时刻”来定义。',
      detail: '三叠纪早期的生态系统从二叠纪末大灭绝中逐步恢复。恐龙和早期哺乳形类在这个纪的较晚阶段出现，比其底界晚了数千万年。理解这个间隔，才能看清“中生代开始”与“恐龙出现”是两个不同节点。',
      source: 'https://stratigraphy.org/gssps/induan'
    },
    '侏罗纪': {
      onset: '在奥地利 Kuhjoch 剖面，以菊石 Psiloceras spelae tirolicum 的首次出现层位确定底界。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '金钉子位于 Kössen 组顶部以上约 5.8 米；菊石与其他微体化石帮助对比。三叠纪末灭绝和随后生态恢复是附近的重大背景，不能直接替代这一固定层位。',
      detail: '进入侏罗纪后，恐龙继续扩展生态空间，并演化出丰富的形态。始祖鸟等鸟类近亲的著名记录属于晚侏罗世，距本纪开端仍有很长时间。侏罗纪的开始不是“恐龙第一次出现”，而是由海相地层中的菊石界标来定位。',
      source: 'https://stratigraphy.org/gssps/hettangian'
    },
    '白垩纪': {
      onset: '本网站沿用约 143.1 Ma 的年龄估计；白垩纪最底部的贝里阿斯期尚无获批的全球金钉子，仍需综合微体化石与磁性地层对比。',
      boundaryType: 'GSSP 尚未批准；年龄为估计值，非 GSSA',
      evidence: '以 Calpionella alpina 亚带及法国 Tré Maroua 剖面为核心的既往方案未获分委员会批准，不能把它写成正式标准。微体化石、菊石与磁极性等可用于研究对比，但候选标志不等于已批准的界线。',
      detail: '白垩纪延续了恐龙的多样化，也见证开花植物的重要扩展。开花植物并不定义其开始，“白垩”沉积也不是全球同时出现。当前仍需区分可用于研究的对比方案、年代表给出的近似年龄，以及尚待确定的正式底界。',
      source: 'https://cretaceous.stratigraphy.org/news/berriasian-gssp'
    },
    '古近纪': {
      onset: '在突尼斯 El Kef 附近的 Oued Djerfane 剖面，以界线黏土底部的红色层位定义开始，附近具有显著铱异常。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '该点同时定义古近纪、新生代、古新世和丹麦期底界。撞击相关地球化学信号与生物灭绝记录帮助全球对比；“哺乳动物出现”不是界标，因为哺乳动物早已存在。',
      detail: '约 6600 万年前的白垩纪末危机重塑了海陆生态系统，非鸟恐龙灭绝，鸟类和许多哺乳动物谱系幸存。古近纪内，哺乳动物继续辐射，气候从较温暖状态走向南极大冰盖建立。后者发生在本纪内部，不能与古近纪起点混淆。',
      source: 'https://stratigraphy.org/gssps/danian'
    },
    '新近纪': {
      onset: '以意大利 Lemme–Carrosio 剖面距顶部约 35 米的固定点开始，对应磁极性时段 C6Cn.2n 的底部附近。',
      boundaryType: '正式全球界线层型剖面和点位 GSSP',
      evidence: '磁性记录结合浮游有孔虫、钙质超微化石及 Mi-1 氧同位素事件进行对比。Paragloborotalia kugleri 的当地首现位于界线之上，不能把它与金钉子点位简单写成完全重合；年龄保留本图的 23.04 Ma。',
      detail: '新近纪包括中新世和上新世，海洋、陆地气候与生态系统持续变化。早期人类谱系出现在这个纪的较晚部分，远晚于新近纪底界。界线的识别依赖多种海洋地层信号，而不是人类或某种现代动物出现。',
      source: 'https://stratigraphy.org/gssps/aquitanian'
    },
    '第四纪': {
      onset: '在意大利西西里 Monte San Nicola 剖面，以 Nicola 腐泥层（MPRS 250）正上方泥灰岩层的底面定义开始。',
      boundaryType: '正式 GSSP（2009 年用于第四纪与更新世底界）',
      evidence: '该点与杰拉期、更新世底界重合；天文调谐、海洋同位素和附近的高斯—松山地磁转换提供对比依据。金钉子不是简单等于那次磁极翻转，也不是以第一批冰川或人类出现来定义。',
      detail: '第四纪从约 258 万年前延续到今天，包含更新世和全新世，冰期与间冰期反复交替。南极冰盖和早期人属都在第四纪之前已有记录，因此“冰川出现”或“人类诞生”都不能充当其正式开端。我们现在位于第四纪的全新世间冰期。',
      source: 'https://quaternary.stratigraphy.org/major-divisions'
    }
  };

  for (const eon of data.eons) {
    const extra = eonDetails[eon.id];
    if (!extra) throw new Error('Missing eon geology details: ' + eon.id);
    if (!Object.prototype.hasOwnProperty.call(eon, 'world')) eon.world = eon.summary;
    Object.assign(eon, extra);
    for (const period of eon.periods) {
      const periodExtra = periodDetails[period.name];
      if (!periodExtra) throw new Error('Missing period geology details: ' + period.name);
      if (!Object.prototype.hasOwnProperty.call(period, 'world')) period.world = period.detail;
      Object.assign(period, periodExtra);
    }
  }

  data.geologyNotes = {
    baseline: '年代数值沿用 ICS 2024/12；本补充不修改既有起止年龄。',
    boundaryGuide: 'GSSP（金钉子）把界线固定在特定岩层或其他地质记录的一个点位；GSSA 直接以数值年龄定义。化石首现通常指指定剖面的记录，不等于该物种在全球瞬间诞生。',
    versionNote: 'ICS 已发布 2026/06 静态表，调整安尼期、奥伦尼期与吴家坪期的数值年龄；这些期级调整不改变本页 4 宙与 26 个分段的现有起止值。部分旧版 GSSP 介绍页保留较早年龄，本页数值统一按 2024/12 表读取。',
    source: changelog
  };

  const sources = [
    { title: 'ICS · 全球地层界线名录', url: register, note: 'GSSP、GSSA 的定义与批准状态；包括太古宙 4031 Ma 界线及尚列拟议的内部数值界线。' },
    { title: 'ICS · 年代表修订记录 2012—2026', url: changelog, note: '核对版本差异、太古宙底界修订与成冰纪的临时校准年龄；本页保留 2024/12 年代基准。' },
    { title: 'ICS · 冥古宙 GSSA 的正式批准', url: eonDetails.hadean.source, note: '2022 年批准 4567.30 ± 0.16 Ma 数值起点，图表取整为 4567 Ma。' },
    { title: 'ICS · 成冰纪底界', url: periodDetails['成冰纪'].source, note: '约 720 Ma 为临时校准年龄，正式 GSSP 尚待批准。' },
    { title: 'ICS · 埃迪卡拉纪底界', url: periodDetails['埃迪卡拉纪'].source, note: 'Enorama Creek 盖帽碳酸盐岩底面的岩层界标。' },
    { title: 'ICS · 寒武纪与显生宙底界', url: periodDetails['寒武纪'].source, note: 'Fortune Head 剖面与 pedum 遗迹化石界标。' },
    { title: 'ICS · 奥陶纪底界', url: periodDetails['奥陶纪'].source, note: 'Green Point 第 23 层与 Iapetognathus fluctivagus 牙形石。' },
    { title: 'ICS · 志留纪底界', url: periodDetails['志留纪'].source, note: 'Dob’s Linn 固定层位与笔石标志；澄清旧版化石带对应错误。' },
    { title: 'ICS · 泥盆纪底界', url: periodDetails['泥盆纪'].source, note: 'Klonk 第 20 层与 uniformis 笔石。' },
    { title: 'ICS · 石炭纪底界及其已知问题', url: periodDetails['石炭纪'].source, note: 'La Serre 金钉子仍被采用，但生物地层对比存在已知精度问题。' },
    { title: 'ICS · 二叠纪底界', url: periodDetails['二叠纪'].source, note: 'Aidaralash Creek 剖面的牙形石界标。' },
    { title: 'ICS · 三叠纪底界', url: periodDetails['三叠纪'].source, note: '浙江煤山 D 剖面第 27c 层与 Hindeodus parvus。' },
    { title: 'ICS · 侏罗纪底界', url: periodDetails['侏罗纪'].source, note: 'Kuhjoch 剖面与 Psiloceras spelae tirolicum 菊石。' },
    { title: '白垩纪地层分委员会 · 贝里阿斯期方案状态', url: periodDetails['白垩纪'].source, note: '既往金钉子提案未获批准；候选方案不能当作正式界线。' },
    { title: 'ICS · 古近纪与新生代底界', url: periodDetails['古近纪'].source, note: 'El Kef 界线黏土与铱异常。' },
    { title: 'ICS · 新近纪底界', url: periodDetails['新近纪'].source, note: 'Lemme–Carrosio 固定点与磁性、微体化石等综合对比信号。' },
    { title: '第四纪地层分委员会 · 正式界线', url: periodDetails['第四纪'].source, note: 'Monte San Nicola 岩层界标；第四纪、更新世和杰拉期共用底界。' }
  ];
  for (const source of sources) {
    if (!data.sources.some(existing => existing.url === source.url)) data.sources.push(source);
  }
})();
