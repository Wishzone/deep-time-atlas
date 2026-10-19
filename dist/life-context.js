/* Life present during each climate interval, not first-appearance or exact-range data.
 * Broad intervals contain changing communities; regional examples are labelled.
 * Load after data.js and climate-data.js. Sources are added to the reading guide.
 */
(() => {
  'use strict';
  const sources = {
    early: {title:'Smithsonian · 微生物世界与早期生命',url:'https://naturalhistory.si.edu/education/teaching-resources/life-science/early-life-earth-animal-origins',note:'叠层石、产氧微生物及更晚的埃迪卡拉生命；仅用于生命背景，年代分界沿用本图的 ICS 版本。'},
    oxygen: {title:'Schopf · 大氧化事件的生物证据',url:'https://pubmed.ncbi.nlm.nih.gov/24821442/',note:'产氧光合作用早于大氧化事件；氧化过程与微生物群落的响应。'},
    snowball: {title:'PNAS · 雪球地球时期的微生物群落',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC153566/',note:'Kingston Peak 地层的原核和真核微体化石，提供生命跨越冰川环境的证据；论文旧测年不用于本图时间轴。'},
    refugia: {title:'PNAS · 雪球期冰下融水与宜居环境',url:'https://doi.org/10.1073/pnas.1909165116',note:'地球化学证据与冰缘含氧环境模型，帮助讨论真核生物如何延续；不把某种避难所模型当成已知全球分布。'},
    algae: {title:'Nature · 成冰纪海洋中的藻类兴起',url:'https://www.nature.com/articles/nature23457',note:'甾烷分子化石记录两次主要冰期之间藻类生态重要性的上升；不等于藻类在此时才起源。'},
    ordovician: {title:'NPS · 奥陶纪海洋群落',url:'https://www.nps.gov/articles/000/ordovician-period.htm',note:'腕足动物、苔藓动物、三叶虫等海洋群落与奥陶纪末环境变化。'},
    extinctions: {title:'NPS · 地质历史中的大灭绝',url:'https://www.nps.gov/subjects/fossils/mass-extinctions-through-geologic-time.htm',note:'奥陶纪末海洋生物危机及冰川进退、海平面与生境变化；时间相伴不等于单因果。'},
    coalforest: {title:'NPS · 晚石炭世森林与陆地动物',url:'https://www.nps.gov/articles/000/pennsylvanian-period.htm',note:'石松类、木贼类、蕨类及石炭纪陆地生态；不同地区不能画成同一景观。'},
    amphibians: {title:'NPS · 早石炭世四足动物',url:'https://home.nps.gov/articles/000/mississippian-period.htm',note:'石炭纪两栖类及其后续多样化，区别于更晚的现代蛙类和蝾螈。'},
    cenozoic: {title:'NPS · 新生代陆地生命演化',url:'https://www.nps.gov/subjects/fossils/evolution-on-land.htm',note:'哺乳动物、开花植物与后来扩展的草原；化石公园提供区域性记录。'},
    quaternary: {title:'NPS · 第四纪生命与环境',url:'https://www.nps.gov/articles/000/quaternary-period.htm',note:'冰期旋回、更新世生物群与全新世；用作长期气候背景。'},
    homo: {title:'ASU · 第四纪开始前的人属证据',url:'https://news.asu.edu/20250813-science-and-technology-asu-scientists-uncover-new-fossils-and-new-species-ancient-human',note:'研究团队报道东非约 280 万—260 万年前的人属化石，早于本图第四纪起点。'},
    sapiens: {title:'Smithsonian · 智人的存续与生活',url:'https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens',note:'智人约 30 万年前至今的记录及采集、狩猎和技术；冰期不是智人的起源日期。'},
    neanderthals: {title:'Smithsonian · 尼安德特人',url:'https://humanorigins.si.edu/evidence/human-fossils/species/homo-neanderthalensis',note:'欧洲与亚洲部分地区约 40 万—4 万年前的尼安德特人；不能延伸到末次盛冰期。'},
    beringia: {title:'NPS · 白令地区的冰期生态',url:'https://www.nps.gov/articles/aps-v12-i2-c8.htm',note:'末次冰期未被冰盖覆盖的白令地区、草原苔原及猛犸象；这是区域示例，不是全球景观。'},
    megafauna: {title:'NPS · 白令地区的更新世大型哺乳动物',url:'https://www.nps.gov/articles/aps-17-1-4.htm',note:'末次盛冰期的猛犸象、野牛等动物及食物网；群落在退冰过程中发生重组。'},
    pollen: {title:'USGS · 阿拉斯加晚冰期—全新世植被记录',url:'https://www.usgs.gov/publications/late-glacial-holocene-pollen-based-vegetation-history-pass-lake-prince-wales-island',note:'Pass Lake 花粉记录显示新仙女木附近松类减少、桤木和蕨类扩展；仅代表该地区。'},
    farming: {title:'Smithsonian · 人类改变生态系统',url:'https://humanorigins.si.edu/human-characteristics/humans-change-world',note:'全新世农业、驯化与聚落逐步发展；本图不采用该旧页面中的现代人口统计或较旧智人起源年代。'}
  };
  const resident = (name, description, key) => ({name, description, source:sources[key].url});
  window.LIFE_CONTEXT = {
    huronian: {
      world:'这仍主要是微生物的世界；氧气、冰川与海洋化学同时经历漫长变化。',
      residents:[
        resident('产氧微生物','蓝细菌及其祖先的产氧光合作用早于冰期群开始，持续改变周围环境。','oxygen'),
        resident('微生物席群落','微生物可以聚成薄层并留下叠层结构；生命延续不等于每次冰进都能留下完整化石记录。','early')
      ],
      change:'大氧化事件与冰期群在时间上相近。可比较生物活动、大气与冰川的变化，但不能由重合直接认定某一种微生物造成每次冰进。',
      beforeId:'early-life',afterId:'sturtian',sources:[sources.oxygen,sources.early]
    },
    sturtian: {
      world:'冰封之中仍有微生物和真核生物延续，生命并未被清空后重新开始。',
      residents:[
        resident('原核微生物群落','与冰川地层相关的微体化石及叠层结构，记录了原核微生物参与的生态系统。','snowball'),
        resident('微小真核生物','化石与谱系证据支持部分真核类群跨越冰期；开放水域、冰缘等生存环境的范围仍在研究。','refugia')
      ],
      change:'两次主要雪球冰期之间，分子化石显示海洋藻类的生态重要性上升。这是食物网的变化线索，不等于所有藻类在退冰后才诞生。',
      beforeId:'great-oxidation',afterId:'marinoan',sources:[sources.snowball,sources.refugia,sources.algae]
    },
    marinoan: {
      world:'第二次主要冰封面对的是已经存在微生物和藻类的海洋世界。',
      residents:[
        resident('海洋藻类谱系','两次冰期之间已有藻类分子化石信号；部分真核谱系延续到退冰之后，不能据此还原每一处海面的生存状态。','algae'),
        resident('细菌与其他微生物','微生物仍是生态基础。冰缘含氧环境等研究帮助解释生存空间，但不是全球统一的避难所地图。','refugia')
      ],
      change:'退冰后进入埃迪卡拉纪，更晚才出现本图约 5.8 亿年前的大型软体生物繁盛节点；不能把那一幕提前画进马里诺冰期。',
      beforeId:'sturtian',afterId:'ediacaran-life',sources:[sources.algae,sources.refugia,sources.early]
    },
    ordovician: {
      world:'冰川扩张时，浅海早已生活着丰富的无脊椎动物群落。',
      residents:[
        resident('腕足动物与苔藓动物','它们是当时海洋群落的一部分；许多支系在奥陶纪末危机中受损，并非整个大类全部消失。','ordovician'),
        resident('三叶虫与笔石','这些早已存在的类群留下丰富化石，帮助比较危机前后海洋生物组成的变化。','extinctions')
      ],
      change:'冰进、退冰和浅海生境变化，与两轮显著灭绝相伴。后续海洋群落由幸存谱系继续演化，而非从零开始。',
      beforeId:'plants-land',afterId:'late-paleozoic-ice',sources:[sources.ordovician,sources.extinctions]
    },
    paleozoic: {
      world:'高纬度冰盖与低纬度陆地生态并存；六千万年的区间内，森林和动物群落不断更替。',
      residents:[
        resident('石松类、木贼类与蕨类','尤其在石炭纪后段，部分热带湿地存在高大的这些植物及煤沼森林；不代表全球都覆盖雨林。','coalforest'),
        resident('两栖型四足动物','石炭纪记录了多样的水陆脊椎动物；它们不能直接等同于今天的青蛙和蝾螈。','amphibians')
      ],
      change:'这段冰室气候跨越石炭纪和二叠纪早段，生境随地区及时间改变。二叠纪末大灭绝发生得更晚，不能把它当作这条色带结束的一瞬。',
      beforeId:'plants-land',afterId:'permian-extinction',sources:[sources.coalforest,sources.amphibians]
    },
    antarctic: {
      world:'这段延续至今的冰室气候中，陆地已有丰富哺乳动物和开花植物，后来才加入人类的故事。',
      residents:[
        resident('多样的陆地哺乳动物','哺乳动物在冰室建立前已长期存在；此后不同地区的化石记录显示群落持续演化与更替。','cenozoic'),
        resident('森林与后来扩展的草原','开花植物早已存在，草原在这一长区间中进一步扩展；不能把今天的草原景观放在整段历史中。','cenozoic'),
        resident('后段才出现的人类谱系','智人仅占这三千多万年中极短的末段，早期南极冰盖建立时还没有智人。','sapiens')
      ],
      change:'冰室是一个长期气候背景，不是一场持续不变的冰灾。生命群落、植被与冰量各有自己的变化节奏。',
      beforeId:'kpg-extinction',afterId:null,sources:[sources.cenozoic,sources.sapiens]
    },
    quaternary: {
      world:'许多冰期与间冰期轮替，已有的人类谱系和哺乳动物经历了多个不同世界。',
      residents:[
        resident('已存在的早期人属','约 280 万—260 万年前的人属化石早于第四纪起点；冰川旋回与人属起源不是同一个节点。','homo'),
        resident('后段才出现的智人','智人约在 30 万年前出现，不能覆盖整个 258 万年区间。','sapiens'),
        resident('更新世大型哺乳动物','猛犸象等是较晚更新世的代表；不同地区、不同旋回的动物名单并不相同，也并未全部延续至今。','quaternary')
      ],
      change:'反复冷暖变化伴随分布区和生境调整。这里的生命背景跨越多个阶段，下面的末次冰期和全新世可以分别放大比较。',
      beforeId:'homo',afterId:null,sources:[sources.quaternary,sources.homo,sources.sapiens,sources.megafauna]
    },
    'last-interglacial': {
      world:'上一次主要温暖间冰期到来时，智人和尼安德特人都已经存在。',
      residents:[
        resident('智人','我们的物种早于这一暖期出现；这一节点代表气候改变，不代表人类刚刚诞生。','sapiens'),
        resident('尼安德特人','生活在欧洲与亚洲部分地区的人类近亲，与智人的存续年代相互重叠。','neanderthals')
      ],
      change:'随后进入末次冰期，两个人类谱系都继续了一段历史；间冰期结束并不是某个人种的灭绝界线。',
      beforeId:'homo-sapiens',afterId:'last-glacial',sources:[sources.sapiens,sources.neanderthals]
    },
    'last-glacial': {
      world:'这并非人类出现之前的世界：智人生活在其中，其他人类近亲仅见于这段时期的前部。',
      residents:[
        resident('智人','通过采集、狩猎和多样技术生活于不同环境；没有一个共同的“冰期开始日”决定所有人群的变化。','sapiens'),
        resident('前部仍有尼安德特人','其记录延续到约 4 万年前，比末次盛冰期早结束；不能画成跨越整条末次冰期的常驻条。','neanderthals'),
        resident('部分北方地区的草原苔原','未被冰盖覆盖的白令地区有草本植被与大型食草动物，冰期并不意味着地面处处只有冰。','beringia')
      ],
      change:'内部既有冰量增长，也有回暖和退冰。植物、动物及人群的分布随时间和地区改变；最大冰量阶段只是其中一小段。',
      beforeId:'last-interglacial',afterId:'holocene',sources:[sources.sapiens,sources.neanderthals,sources.beringia]
    },
    'last-glacial-maximum': {
      world:'冰盖接近最大时，冰外仍有生态系统和人类；白令地区提供了鲜明的区域例子。',
      residents:[
        resident('已经存在的智人','智人跨越这一寒冷阶段继续生活；他们不是等待退冰之后才出现。','sapiens'),
        resident('猛犸象、野牛等食草动物','白令地区的化石与同位素记录显示多类食草动物利用不同植物资源，而不是一个单一食物网。','megafauna'),
        resident('草原苔原植被','部分未冰封地区的草本植物支撑食草动物；这样的景观不能代表整个地球。','beringia')
      ],
      change:'随后退冰与海平面上升改变通道和生境，原有群落逐步重组。不同动物的消失时间和原因不能归为同一个瞬间。',
      beforeId:'last-glacial',afterId:'younger-dryas',sources:[sources.sapiens,sources.megafauna,sources.beringia]
    },
    'younger-dryas': {
      world:'短暂回冷作用于早已有人类和植被的退冰世界，各地生态响应并不相同。',
      residents:[
        resident('智人群体','人类已长期存在；这个名称指气候冷事件，不指一种新的人类或一次全球统一的文化转变。','sapiens'),
        resident('松类、桤木和蕨类的区域群落','阿拉斯加东南部 Pass Lake 花粉显示松类减少、桤木与蕨类扩展；这是局地记录，不是全球植被清单。','pollen')
      ],
      change:'随后进入全新世。花粉记录把气候转折与当地植被放在同一时间框架，但不能直接把一个湖泊的变化推广到所有大陆。',
      beforeId:'last-glacial-maximum',afterId:'holocene',sources:[sources.sapiens,sources.pollen]
    },
    holocene: {
      world:'全新世承接已有的生命世界，人类随后逐步扩大农业、聚落和对生态系统的影响。',
      residents:[
        resident('智人与多样生活方式','一些人群发展农业和聚落，另一些继续采集狩猎；并非一进入全新世，所有地方就同时开始耕作。','farming'),
        resident('逐步驯化的作物与家畜','小麦、稻及多种家畜在不同地区和时间经历驯化与扩散，它们的栽培品种不是全新世起点已全部出现。','farming')
      ],
      change:'我们仍处在这个间冰期。农业和土地利用逐渐改变生境，这种变化有地区历史，不能仅由气候转暖推出文明必然发生。',
      beforeId:'younger-dryas',afterId:null,sources:[sources.farming,sources.sapiens]
    }
  };
  const data=window.DEEP_TIME_DATA;
  if(data){
    const known=new Set((data.sources||[]).map(source=>source.url));
    data.sources=[...(data.sources||[]),...Object.values(sources).filter(source=>!known.has(source.url))];
  }
})();
