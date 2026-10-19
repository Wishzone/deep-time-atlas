/* Evidence notes supplement data.js. First records are not exact origin dates. */
(() => {
  'use strict';
  const data = window.DEEP_TIME_DATA;
  if (!data || !Array.isArray(data.events)) throw new Error('event-details.js requires data.js');
  const details = {
    'big-bang': {
      onset: '把可观测宇宙向过去推演，得到更热、更密、持续膨胀的早期状态；这里的起点是宇宙学模型的时间原点，并非拍摄到的一次爆炸。',
      evidence: '星系红移与距离的关系、宇宙微波背景、轻元素丰度相互支持热大爆炸模型。约 138 亿年的年龄来自观测与模型拟合；最初极短时刻的物理过程仍不完全清楚。',
      detail: '随着空间膨胀，早期宇宙逐渐冷却，粒子、原子核和中性原子先后形成。大爆炸没有一个位于空间中的爆心，今天各处都可以看到宇宙早期留下的线索。',
      boundaryType: '观测推断',
      source: 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/'
    },
    'first-atoms': {
      onset: '自由电子大量与原子核结合，散射光子的电子减少，光开始能够长距离传播；这段变化称为复合与光子退耦。',
      evidence: '宇宙微波背景的近乎均匀辐射和微小温度起伏，是这段时期的直接遗迹。约 38 万年是模型推断的代表年龄，形成与退耦并非发生在同一瞬间。',
      detail: '在此之前，光经常被自由电子散射，宇宙像不透明的雾。中性原子大量形成后，光得以离开；这批光被后来的宇宙膨胀拉长成今天的微波。',
      boundaryType: '物理转变 · 观测推断'
    },
    'first-stars': {
      onset: '原始气体在引力作用下坍缩、升温，中心开始持续核聚变，产生第一批恒星的光；不是全宇宙同时亮起。',
      evidence: '遥远星系的光谱、早期星光与再电离的线索，以及结构形成模型约束宇宙黎明。尚不能把某个已发现天体等同“宇宙第一颗恒星”；本图用约 135 亿年前作为示意位置。',
      detail: '第一批恒星主要由氢和氦组成，它们在核聚变和生命末期的过程中产生、释放更重的元素。后来的恒星和行星由一代代被改变的气体形成；精确的首次点亮时间仍在研究。',
      boundaryType: '观测推断 · 示意时点',
      source: 'https://science.nasa.gov/mission/webb/early-universe/'
    },
    'solar-system': {
      onset: '气体与尘埃云坍缩形成原太阳和周围的盘，盘中最早固体颗粒凝结，随后不断碰撞、聚集成更大天体。',
      evidence: '陨石保存早期太阳系的固体材料，其放射性同位素年龄提供时间锚点；其他年轻恒星周围的盘也让我们看到类似过程。约 46 亿年是取整值，太阳和行星的形成持续了一段时间。',
      detail: '盘中细小颗粒先聚成更大的碎块，再形成小行星、行星胚胎和行星。太阳、地球与月球的形成分别对应不同过程，因此不共用一个精确“生日”。',
      boundaryType: '渐进转变 · 同位素测年',
      source: 'https://science.nasa.gov/solar-system/meteors-meteorites/facts/'
    },
    'earth-born': {
      onset: '太阳周围的岩石天体反复碰撞、吸积，形成能在自身引力下聚合的原始地球，内部逐渐分化出富金属的核与硅酸盐外层。',
      evidence: '地球物质与陨石中的铅等同位素记录共同约束地球年龄，常用估计约 45.4 亿年，不确定性小于约 1%。最老的现存地壳岩石不等于地球形成时的全部物质。',
      detail: '年轻地球经历强烈撞击与加热，表面并不是今天熟悉的海洋和大陆。吸积、内部熔融和冷却相互重叠，因此“地球诞生”表示一个形成阶段，而非单独的一天。',
      boundaryType: '渐进转变 · 同位素测年'
    },
    'moon-born': {
      onset: '在巨大撞击模型中，年轻地球附近的碎屑物质聚集成月球，随后月球冷却并形成早期地壳。',
      evidence: '月岩的年龄与化学、同位素组成，以及地月系统的动力学性质约束形成模型。地球与月球组成的相似性需要解释；撞击方式、数量和准确时间尚有不同方案。',
      detail: '广泛研究的模型认为，巨大撞击把物质送入地球周围，随后聚成月球。约 45 亿年前是概略标记，月球的聚集、岩浆海冷却与地壳结晶对应不同的计时事件。',
      boundaryType: '形成模型 · 岩石测年'
    },
    'early-life': {
      onset: '约 35 亿年前的地层已留下可归因于微生物活动的叠层结构等记录；这是生命“被保存下来的证据”，不是已知的起源瞬间。',
      evidence: '叠层石的层状构造、微观结构和相关化学信号可相互检验。约 37 亿年前及更早的候选证据可能受非生物过程、变质或后期污染影响，解释仍存在争论。',
      detail: '早期生命以肉眼看不见的微生物为主，它们组成的微生物席可以黏住沉积颗粒，逐层留下叠层石。生命何时、何处以及如何起源仍未解决，现存最早记录只给出“至少已经存在”的时间下限。',
      boundaryType: '早期生命证据 · 起源未知'
    },
    'great-oxidation': {
      onset: '氧气不再只在局部短暂出现，而开始持续改变大气和地表环境；岩石中与缺氧大气有关的硫同位素异常逐渐消退，是关键线索之一。',
      evidence: '硫同位素、氧化风化产物及沉积岩中的氧化还原指标共同重建氧化过程。不同地区记录可能受到再搬运与保存条件影响，不能把单一代理指标当成全球瞬时开关。',
      detail: '产氧微生物早于这场环境转变出现，氧气起初会被海洋和岩石中的还原性物质消耗。约 24 亿年前开始的大气氧化改变了生态条件，但氧含量经历波动，远未立即达到今天的水平。',
      boundaryType: '渐进转变 · 地球化学证据',
      source: 'https://www.nature.com/articles/s41467-018-04621-x'
    },
    'huronian': {
      onset: '古元古代地层中出现多套冰川成因沉积，表示冰川多次扩张；冰期之间又有不受冰川控制的沉积阶段。',
      evidence: '休伦地区的冰川沉积、冰筏搬运的落石等保存了冰活动记录。约 24 亿至 21 亿年前是这组事件的概括，不同地层的对应关系和冰盖范围仍有不确定性。',
      detail: '休伦冰期群包含多轮冰进与冰退，并不意味着地球连续三亿年保持同一温度。它与大气氧化在时间上相近，温室气体与生物活动的变化可能参与降温，但不是一个已经完全解决的单因果故事。',
      boundaryType: '多次冰川事件 · 地质证据',
      source: 'https://www.climate.gov/news-features/climate-qa/whats-coldest-earths-ever-been'
    },
    'sturtian': {
      onset: '多大陆的沉积记录出现广泛冰川作用，其中一些当时位于低纬度；起点由含冰川沉积地层附近的可测年层位约束。',
      evidence: '冰川沉积与古地磁纬度共同支持低纬冰川；火山灰锆石的铀铅年龄等把起点约束在 7.17 亿年前附近。记录能证明极端冰封，却不能单独还原每一片海水的开阔或封冻状态。',
      detail: '冰雪反射阳光，会增强降温，使地球进入难以退出的寒冷状态。斯图尔特冰期持续五千多万年，是“雪球地球”的主要候选阶段之一；生命仍在适合的微环境中延续。',
      boundaryType: '冰川事件 · 地质与测年证据',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5677351/'
    },
    'marinoan': {
      onset: '斯图尔特退冰后的间隔期结束，多地重新出现冰川沉积；约 6.50 亿年前在这里仅作概略起点，不能当成精确界线。',
      evidence: '冰川沉积、古纬度和上覆的盖帽碳酸盐记录从冰封到退冰的变化。约 6.35 亿年前的终止受到较好的放射性测年约束，而开始时间的约束更宽。',
      detail: '马里诺冰期是成冰纪另一次主要极端冰封，与斯图尔特冰期之间存在非冰期阶段。结束后的沉积环境发生显著变化，埃迪卡拉纪的正式起点也定义在相关盖帽碳酸盐层位。',
      boundaryType: '冰川事件 · 起点不确定',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5677351/'
    },
    'ediacaran-life': {
      onset: '在多处海相地层中，大型软体生物的压印变得丰富，呈现叶状、分枝状或分节状身体；本节点选取繁盛阶段而非动物起源界线。',
      evidence: '沉积岩保存的身体压印、活动痕迹及部分生物分子线索帮助识别这些生物。软体保存机会有限，许多成员在生命树上的位置仍有争论。',
      detail: '在寒武纪之前，海底已经生活着一批大小与形态各异的复杂生物。它们并不全能归进今天熟悉的动物类群，也不能仅凭外形像叶片就判为植物。',
      boundaryType: '化石证据 · 生态扩展'
    },
    'cambrian': {
      onset: '正式寒武纪起点锚定于加拿大 Fortune Head 剖面的指定层位，与 Treptichnus pedum（也写作 Trichophycus pedum）遗迹化石的出现相联系；演化辐射本身没有单一启动瞬间。',
      evidence: '复杂洞穴遗迹、小壳化石及澄江、伯吉斯页岩等特殊保存的动物化石记录多样化。地层界线是全球对比基准，并不等于每一种动物或每一种身体结构的首次出现。',
      detail: '所谓“大爆发”是持续数千万年的演化过程，动物运动、掘穴、捕食和防御方式日益多样。图上以寒武纪开始作为入口，动物的演化历史则向前延伸到埃迪卡拉纪甚至更早。',
      boundaryType: '正式地层界线 · 演化辐射',
      source: 'https://stratigraphy.org/gssps/fortunian'
    },
    'plants-land': {
      onset: '约 4.7 亿年前的沉积物中已出现被解释为早期陆生植物产生的隐孢子，包括黏合成四联体的微小孢子。',
      evidence: '孢子壁和组合形态提供早期证据，较完整的植物身体化石出现较晚。分子钟可推断更早的起源，但结果依赖化石校准与模型；这里不是一次精确的“首次登陆”日期。',
      detail: '植物登陆先从小型、结构较简单的植物开始，而不是一开始就有森林。随着抵御干燥、输送水分和繁殖方式不断演化，陆地的土壤与食物网也逐步改变。',
      boundaryType: '化石证据 · 渐进转变',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5877938/'
    },
    'ordovician-ice': {
      onset: '晚奥陶世冈瓦纳大陆的冰川显著扩张，冰川沉积、海平面下降和海洋化学变化在地层中留下相互关联的记录。',
      evidence: '冰碛岩及冰川侵蚀记录与古气候代理指标共同约束冰量变化。图中的约 4.45 亿至 4.43 亿年前代表主要冰盛阶段；更长时间范围的冰川活动和具体机制仍有研究讨论。',
      detail: '当更多海水储存在陆地冰盖中，海平面下降，大片浅海生境随之收缩。冰盖之后退缩，海洋环境再次重组，这些变化与奥陶纪末的大灭绝密切相伴。',
      boundaryType: '冰川扩张 · 地质证据'
    },
    'late-paleozoic-ice': {
      onset: '冈瓦纳多地出现反复冰川侵蚀与沉积记录，标志着较长期的冰室气候建立；各区域开始结冰的时间并不一致。',
      evidence: '带擦痕的基岩、冰川谷、冰碛沉积与海陆交替沉积记录冰进冰退。不同研究是否计入较早、较晚的局部冰川，会使整体起止范围不同。',
      detail: '约 3.40 亿至 2.80 亿年前表示这里采用的主要阶段，内部包含许多冰川旋回。南方冰盖扩张时，热带仍可能有湿润煤沼森林，地球各纬度并不会呈现同样景观。',
      boundaryType: '长期冰室 · 多次冰川事件',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6353137/'
    },
    'permian-extinction': {
      onset: '地层中的许多海洋生物类群在很短的地质时间内大量消失，伴随明显的碳循环和海洋环境异常；危机在陆地与海洋上不必完全同步。',
      evidence: '化石组合突变、同位素记录及火山活动与沉积层的测年共同约束事件。正式二叠纪—三叠纪界线有指定地层基准，不能把灭绝全过程压成该界线的一个时点。',
      detail: '西伯利亚大规模岩浆活动释放的物质引发气候和海洋化学剧变，升温与缺氧等压力共同影响生态系统。幸存生物随后经历漫长恢复，不同地区与类群恢复的速度并不相同。',
      boundaryType: '生物危机 · 多重地质证据',
      source: 'https://www.nature.com/articles/s43017-021-00259-4'
    },
    'dinosaurs': {
      onset: '晚三叠世约 2.3 亿年前的骨骼化石中，已能识别出恐龙特有的一组骨盆与四肢等结构特征。',
      evidence: '阿根廷、巴西等地的早期恐龙化石及相关地层测年提供证据。更早的零碎候选化石归属尚有争论，最早已知化石不一定就是谱系真正起源的时间。',
      detail: '最早恐龙只是当时陆地动物群的一部分，并非一出现就统治所有环境。它们后来分化出多样的体型与生活方式，其中一支演化成了今天的鸟类。',
      boundaryType: '化石证据 · 谱系出现'
    },
    'mammals': {
      onset: '早期哺乳形类的牙齿和颌骨逐渐具备精细咬合、换牙减少与新的颌关节等特征；本节点代表这一过渡群的化石记录。',
      evidence: '摩根齿兽等化石约见于晚三叠世至早侏罗世。约 2.25 亿年前巴西齿兽的换牙证据被用于讨论更早的哺乳类特征，但这并不等于已确定冠群哺乳类在该时出现。',
      detail: '摩根齿兽通常归入哺乳形类，属于冠群哺乳类之外的近亲。冠群指现生单孔类、有袋类和胎盘类最近共同祖先及全部后代；牙齿、颌骨、听觉和生理特征是逐步形成的，采用不同定义会得到不同的“最早哺乳动物”年代。',
      boundaryType: '化石证据 · 分类定义相关',
      source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990740/'
    },
    'early-birds': {
      onset: '晚侏罗世始祖鸟等化石把羽翼与牙齿、长骨尾、带爪前肢等特征保存在同一身体上，显示通向鸟类的形态过渡。',
      evidence: '骨骼与羽毛印痕及系统发育比较表明鸟类属于兽脚类恐龙。羽毛早于现代鸟类出现，具羽毛或能滑翔并不自动等于冠群鸟类。',
      detail: '约 1.5 亿年前的始祖鸟是理解鸟类演化的重要窗口，而不是可以确认的“第一只鸟”。现代鸟类共同祖先及其全部后代构成的冠群，起源在更晚时期。',
      boundaryType: '化石证据 · 渐进演化'
    },
    'kpg-extinction': {
      onset: '约 6600 万年前的全球界线层附近出现撞击喷出物，许多化石类群的记录在此终止，非鸟恐龙未在其后的地层中延续。',
      evidence: '富铱异常层、冲击石英、玻璃质喷出物与希克苏鲁伯撞击坑相互对应。不同生态系统的具体崩溃和恢复过程仍需由各地地层记录重建。',
      detail: '大型小行星撞击引发快速环境冲击，重塑了陆地和海洋食物网。鸟类和一些哺乳动物幸存下来；哺乳动物在此之前已经存在很久，之后才在新生代扩展到更多生态位。',
      boundaryType: '撞击事件 · 地层界线',
      source: 'https://www.usgs.gov/publications/new-links-between-chicxulub-impact-structure-and-cretaceoustertiary-boundary'
    },
    'antarctic-ice': {
      onset: '约 3400 万年前，长期气候冷却伴随南极大规模永久冰盖建立；最新地质研究强调东、西南极结冰并非同步。',
      evidence: '海底沉积物、冰筏碎屑、冰蚀地形和海洋氧同位素变化共同约束冰盖演化。局部冰川的记录早于这次大规模扩张，不应把此时说成南极第一次出现任何冰。',
      detail: '始新世—渐新世之交，东南极成为大型冰盖的重要发育中心，西南极部分地区仍有较温和环境。此后冰盖多次扩大和退缩；今天的冰盖不是三千多万年来完全不变的一块冰。',
      boundaryType: '气候转变 · 冰盖扩张',
      source: 'https://www.bas.ac.uk/news/the-dawn-of-the-antarctic-ice-sheets/'
    },
    'human-lineage': {
      onset: '约 700 万至 600 万年前的早期候选人族化石，呈现犬齿、头骨及与直立姿态有关的特征组合，为人类支系提供线索。',
      evidence: '乍得沙赫人等化石和人猿遗传比较共同约束早期分化历史。化石稀少，部分成员的系统位置与运动方式仍有讨论；这个节点不等于人属或智人的出现。',
      detail: '人类与黑猩猩来自更早的共同祖先，而不是由今天的黑猩猩变成。分化后的演化形成许多分支，早期直立行走、牙齿变化与后来脑容量的变化也不是同时完成。',
      boundaryType: '化石与遗传证据 · 谱系分化'
    },
    'homo': {
      onset: '莱迪—杰拉鲁约 280 万年前的下颌骨与牙齿出现被归入人属的特征组合，同时保留较原始性状。',
      evidence: 'LD 350-1 下颌骨、牙齿形态和地层测年支持早期人属记录，后续牙齿发现增加了材料。碎片化化石对具体物种和完整祖先关系的判断仍有限。',
      detail: '人属是比“人类演化支系”更窄的分类，其中包含智人以及多个灭绝物种。人属的早期成员与其他人族曾长期共存，石器也不能单独用来认定制造者一定属于人属。',
      boundaryType: '化石证据 · 分类归属',
      source: 'https://pure.psu.edu/en/publications/early-homo-at-28-ma-from-ledi-geraru-afar-ethiopia/'
    },
    'quaternary': {
      onset: '第四纪的正式起点为意大利 Monte San Nicola 的指定海相层位，年龄约 258 万年；北半球冰盖增强则是跨越一段时间的气候变化。',
      evidence: '地层中的轨道旋回、古地磁与化石用于对比正式界线；海底氧同位素和冰川遗迹记录此后的冰量起伏。第四纪起点不代表全球同时开始第一次结冰。',
      detail: '第四纪包括更新世和全新世，期间冰盖多次扩张又退缩，形成冰期与间冰期交替。冰川旋回受轨道节律及温室气体、冰雪反照率等反馈共同影响，周期也曾发生变化。',
      boundaryType: '正式地层界线 · 气候旋回',
      source: 'https://stratigraphy.org/gssps/gelasian'
    },
    'homo-sapiens': {
      onset: '非洲约 30 万年前的化石已出现与早期智人相符的面部、下颌和牙齿特征，但头颅形态仍呈镶嵌式组合。',
      evidence: '摩洛哥杰贝尔伊尔胡德的化石及伴生受热燧石测年约为 31.5 ± 3.4 万年；其他非洲化石和遗传研究共同约束历史。这不意味着全部现代特征在一个地点、一天内形成。',
      detail: '智人是我们所属的物种，其演化涉及非洲不同人群的长期历史。身体形态、行为与文化变化并不完全同步，早期智人也曾与其他人类物种共存并发生基因交流。',
      boundaryType: '化石与遗传证据 · 渐进形成',
      source: 'https://www.nature.com/articles/nature22336'
    },
    'last-interglacial': {
      onset: '此前冰期结束，冰量减少，许多记录转向更温暖的状态；常用约 12.9 万年前作为这次间冰期的概略入口。',
      evidence: '珊瑚礁及古海岸线、海洋沉积物和冰芯共同记录温度、海平面与冰量。约 12.9 万至 11.6 万年前是常用比较区间，各地区的暖峰与转折并不完全同步。',
      detail: '末次间冰期是全新世之前最近的一次主要间冰期，极地冰量减少，海平面高于今天。它仍属于有长期极地冰盖的冰室世界，不能理解为整个地球都没有冰。',
      boundaryType: '气候阶段 · 多种代理证据'
    },
    'last-glacial': {
      onset: '末次间冰期之后，北半球高纬地区积雪更易越夏保存，冰盖在长期冷却和波动中重新增长；起始并非全球同一天。',
      evidence: '冰芯温度与尘埃记录、海洋氧同位素和陆地冰川遗迹记录多轮冷暖变化。约 11.5 万年前是概略起点，不同指标、地区和年代模型会给出稍有差异的界定。',
      detail: '末次冰期长达约十万年，内部既有较冷阶段，也有较温暖的间冰阶。冰盖规模到后期才接近最大，不能把整个末次冰期都画成末次盛冰期的冰川范围。',
      boundaryType: '气候阶段 · 渐进转变',
      source: 'https://doi.org/10.1038/nature02805'
    },
    'last-glacial-maximum': {
      onset: '末次冰期中的大陆冰盖达到最大规模附近，全球海平面处于很低的位置；它是冰盛状态的时间区间，不是一个新的冰期起点。',
      evidence: '冰碛垄、冰蚀地貌、海岸线与珊瑚测年，以及海洋沉积物帮助重建冰盖和低海平面。不同冰盖的最大范围并非完全同步，约 2.1 万年前只是常用代表时点。',
      detail: '常用比较区间为约 2.3 万至 1.9 万年前，大量水储存在大陆冰盖中，许多今天的陆架当时露出海面。随后退冰和海平面上升持续了数千年，过程间有明显停顿与反转。',
      boundaryType: '冰盛阶段 · 代表时点'
    },
    'younger-dryas': {
      onset: '末次退冰途中，格陵兰和北大西洋周边的气候记录突然转冷，欧洲部分地区植被也重新显示寒冷环境特征。',
      evidence: '格陵兰冰芯的同位素、尘埃与年层，以及湖泊和海洋沉积记录支持这次冷事件。全球各地的响应幅度和时间并不一致，驱动机制及淡水路径仍需多种证据检验。',
      detail: '这次冷事件约发生在 1.29 万至 1.17 万年前，在北大西洋地区尤其突出。它打断了退冰趋势，却不是一次全新的全球大冰期；事件结束后的快速转暖记录被用于定义全新世起点。',
      boundaryType: '区域显著冷事件 · 气候证据',
      source: 'https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=noaa-icecore-2475'
    },
    'holocene': {
      onset: '全新世的正式界线选在格陵兰 NGRIP2 冰芯中氘过量明显变化的位置，记录新仙女木冷阶段结束附近的快速气候转变。',
      evidence: '冰芯年层计数给出距公元 2000 年约 11,700 年的界线年龄，氧同位素、尘埃与降雪变化提供辅助信号。正式参考年为 2000 年；本页“1.17 万年前”采用科普近似值。',
      detail: '全新世是我们生活的间冰期，较温暖的环境中，农业、城市与文明相继发展。间冰期仍保有南极和格陵兰的大冰盖，而且全新世内部也存在显著气候变化。',
      boundaryType: '正式地层界线 · 冰芯标志',
      source: 'https://stratigraphy.org/gssps/holocene'
    },
    'present': {
      onset: '“此刻”是时间轴的观看位置，没有新的地质时代在读到这里时开始；当前所处梅加拉亚期的正式起点约在 4200 年 BP（以 1950 年为基准）。',
      evidence: '梅加拉亚期的全球界线参考点位于印度 Mawmluh 洞石笋，以氧同位素变化和铀钍测年建立基准。该层位用于时间对比，并不表示所有地区在同一年发生相同气候事件。',
      detail: '按本页采用的正式地层表，现在属于显生宙、新生代、第四纪、全新世、梅加拉亚期。“人类世”常用于描述人类影响，但不是本页使用的正式地质世名称。',
      boundaryType: '当前时点 · 正式年代归属',
      source: 'https://stratigraphy.org/gssps/files/meghalayan.pdf'
    }
  };

  for (const event of data.events) {
    if (details[event.id]) Object.assign(event, details[event.id]);
  }

  const sources = [
    { title: 'NASA · 大爆炸观测证据', url: 'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/', note: '宇宙膨胀、轻元素及宇宙微波背景。' },
    { title: 'NASA Webb · 早期宇宙', url: 'https://science.nasa.gov/mission/webb/early-universe/', note: '第一批恒星与星系；首次点亮时间仍由观测和模型约束。' },
    { title: 'NASA · 陨石与太阳系历史', url: 'https://science.nasa.gov/solar-system/meteors-meteorites/facts/', note: '陨石保存早期太阳系材料与年龄信息。' },
    { title: 'Nature Communications · 大氧化事件的硫同位素记录', url: 'https://www.nature.com/articles/s41467-018-04621-x', note: '不同地区硫同位素信号的解释与大气氧化时间约束。' },
    { title: 'NOAA · 地球历史中的极端冰期', url: 'https://www.climate.gov/news-features/climate-qa/whats-coldest-earths-ever-been', note: '休伦冰期群、雪球地球及其地质证据。' },
    { title: 'Science Advances · 成冰纪地质与雪球地球', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5677351/', note: '2017 年综述开放版本；冰川沉积、古纬度与放射性测年。' },
    { title: 'ICS · 寒武纪底界参考点', url: 'https://stratigraphy.org/gssps/fortunian', note: 'Fortune Head 指定层位与遗迹化石标志；正式界线不等于演化过程的瞬时起点。' },
    { title: 'PNAS · 早期陆生植物的演化时间', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5877938/', note: '隐孢子记录、分子钟及化石校准的不确定性。' },
    { title: 'Climate of the Past · 晚奥陶世冰川模拟与地质约束', url: 'https://cp.copernicus.org/articles/22/1781/2026/cp-22-1781-2026.html', note: '主要冰盛阶段与冈瓦纳冰川沉积；模型结果与地质观测需区分。' },
    { title: 'PLOS ONE · 晚古生代冰川侵蚀地貌', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6353137/', note: '纳米比亚冰下大型线状地貌及冈瓦纳冰川证据。' },
    { title: 'Nature Communications · 晚古生代气候旋回', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12533023/', note: '晚古生代大冰期主要阶段约 340–280 Ma 及气候波动。' },
    { title: 'Nature Reviews Earth & Environment · 二叠纪末环境危机', url: 'https://www.nature.com/articles/s43017-021-00259-4', note: '火山活动、海陆灭绝时序、升温与海洋缺氧等机制。' },
    { title: 'Royal Society Open Science · 早期哺乳形类牙齿与分类', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990740/', note: '明确区分冠群哺乳类与摩根齿兽等哺乳形类。' },
    { title: '英国自然历史博物馆 · 最早鸟类的形态', url: 'https://www.nhm.ac.uk/discover/what-were-the-first-birds-like.html', note: '始祖鸟、羽毛及鸟类的恐龙起源。' },
    { title: 'USGS · 希克苏鲁伯与白垩纪末界线', url: 'https://www.usgs.gov/publications/new-links-between-chicxulub-impact-structure-and-cretaceoustertiary-boundary', note: '冲击石英、富铱物质与撞击坑之间的证据联系；年代使用本页地层表。' },
    { title: '英国南极调查局 · 南极冰盖的建立', url: 'https://www.bas.ac.uk/news/the-dawn-of-the-antarctic-ice-sheets/', note: '2024 年研究指出东、西南极冰盖建立并不同步。' },
    { title: 'Smithsonian · 乍得沙赫人', url: 'https://humanorigins.si.edu/evidence/human-fossils/species/sahelanthropus-tchadensis', note: '约 700 万至 600 万年前的早期人类谱系化石及形态。' },
    { title: 'Science · 莱迪—杰拉鲁早期人属', url: 'https://pure.psu.edu/en/publications/early-homo-at-28-ma-from-ledi-geraru-afar-ethiopia/', note: '2015 年原始研究的机构记录，DOI: 10.1126/science.aaa1343。' },
    { title: 'ICS · 第四纪底界参考点', url: 'https://stratigraphy.org/gssps/gelasian', note: 'Monte San Nicola 指定层位，约 2.58 Ma。' },
    { title: 'Nature · 杰贝尔伊尔胡德早期智人', url: 'https://www.nature.com/articles/nature22336', note: '早期智人的镶嵌形态及非洲起源；约 315 ± 34 ka。' },
    { title: 'Nature · 杰贝尔伊尔胡德测年', url: 'https://www.nature.com/articles/nature22335', note: '伴生受热燧石的热释光测年及牙齿测年。' },
    { title: 'Nature · 延伸至末次间冰期的格陵兰冰芯', url: 'https://doi.org/10.1038/nature02805', note: '末次间冰期至末次冰期的连续气候变化，非单一瞬时转冷。' },
    { title: 'NOAA · 格陵兰冰芯温度与积累记录', url: 'https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=noaa-icecore-2475', note: '新仙女木等突发气候事件；不同年代标尺的数值需区别。' },
    { title: 'ICS · 全新世界线与 NGRIP 冰芯', url: 'https://stratigraphy.org/gssps/holocene', note: '氘过量标志及距公元 2000 年约 11,700 年的参考年龄。' },
    { title: 'ICS · 梅加拉亚期正式定义', url: 'https://stratigraphy.org/gssps/files/meghalayan.pdf', note: 'Mawmluh 石笋界线约为 4200 年 BP，即 4250 年 b2k。' }
  ];
  data.sources = data.sources || [];
  const known = new Set(data.sources.map(source => source.url));
  for (const source of sources) {
    if (!known.has(source.url)) {
      data.sources.push(source);
      known.add(source.url);
    }
  }
})();
