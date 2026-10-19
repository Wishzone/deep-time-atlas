(() => {
  'use strict';
  const data = window.DEEP_TIME_DATA;
  const iceData = window.ICE_DATA;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const escape = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const labels = {cosmos:'宇宙起源',earth:'地球变迁',life:'生命演化',ice:'冰川气候',human:'人类故事'};
  const colors = {cosmos:'#d7c6a1',earth:'#a6c9d1',life:'#bed59d',ice:'#91c8db',human:'#d0ad92'};
  let scope = 'all', category = 'all', index = 0, events = data.events, playTimer = null, playing = false;
  let timeline = null;
  const reader = new window.EventReader({onClose:stopPlay});

  function glyph(kind) {
    const paths = {
      cosmos:'<circle cx="60" cy="60" r="10"/><circle cx="60" cy="60" r="28" stroke-dasharray="2 7"/><circle cx="60" cy="60" r="46" opacity=".4"/><path d="M60 7v31m0 44v31M7 60h31m44 0h31M23 23l20 20m34 34 20 20M23 97l20-20m34-34 20-20"/><circle cx="60" cy="60" r="3" fill="currentColor"/>',
      earth:'<circle cx="60" cy="60" r="40"/><ellipse cx="60" cy="60" rx="21" ry="40"/><ellipse cx="60" cy="60" rx="40" ry="16"/><path d="M20 60h80M60 20v80"/><ellipse cx="60" cy="60" rx="58" ry="20" transform="rotate(-28 60 60)" opacity=".45"/>',
      ice:'<path d="M60 9v102M16 35l88 50M16 85l88-50M47 19l13 12 13-12M47 101l13-12 13 12M20 49l17-5-3-18M100 71l-17 5 3 18M34 94l3-18-17-5M86 26l-3 18 17 5"/><path d="m60 39 18 10v22L60 81 42 71V49Z" opacity=".6"/>',
      life:'<path d="M35 15c0 35 50 55 50 90M85 15c0 35-50 55-50 90M37 23h46M44 39h32M52 52h16M52 68h16M44 81h32M37 97h46"/><circle cx="35" cy="15" r="3"/><circle cx="85" cy="105" r="3"/>',
      cell:'<path d="M86 27c21 17 19 49 2 66s-48 14-63-1C6 72 17 44 32 28c14-15 37-16 54-1Z"/><path d="M81 34c16 13 13 38 1 52S45 99 31 86c-13-14-6-34 7-49s30-15 43-3Z" opacity=".3"/><ellipse cx="59" cy="61" rx="14" ry="18" transform="rotate(30 59 61)"/><circle cx="42" cy="44" r="3"/><circle cx="76" cy="77" r="4"/><path d="m69 36 5 5M33 69l6 3M48 87l6-3"/>',
      dinosaur:'<path d="M12 68c15 1 23-5 31-14 7-8 21-9 33-3l3-23c1-8 11-10 16-5l8 10-12 6-1 26c-1 10-7 13-15 14l-4 20H60l1-21-13-2-8 19H29l7-23-24-4Z"/><circle cx="91" cy="28" r="1.5" fill="currentColor"/><path d="m49 57 8 5 9-4M62 70l15-3" opacity=".4"/>',
      mammal:'<path d="M17 77c-10-8-8-23 2-26 7-2 11 6 8 12 10-4 17-15 32-12l9-13c2-7 9-11 11-6l1 7 9-3 12 8-4 8 9 5-13 11-15 2-2 21H64l-1-18-17 2-5 17H29l5-22-7-7"/><circle cx="91" cy="47" r="1.5" fill="currentColor"/><path d="M16 50c-9-20 13-32 24-17"/>',
      human:'<circle cx="66" cy="25" r="9"/><path d="m60 36-9 26 21 9-8 30M54 58l-10 21-16 11M58 44l18 13 18-9M53 43 36 54l-10-2M59 36l14 4"/><path d="M97 18v12M91 24h12M26 16v8M22 20h8" opacity=".6"/>',
      tree:'<path d="M60 106V42m0 31 20-13M60 84 40 68"/><path d="M60 12 36 44h13L27 69h20L30 85h60L73 69h20L71 44h13Z"/>',
      sea:'<path d="M60 16c23 8 33 23 28 45-6 21-17 33-28 44-12-12-24-24-28-44-5-22 5-37 28-45Z"/><path d="M60 17v88M41 34l19 10 19-10M35 49l25 11 25-11M37 65l23 10 23-10M45 82l15 8 15-8"/>',
      bird:'<path d="M12 69c21-4 29-12 35-30l13 18 23-29 13 7-9 9-9 31-15-9-13 9-16-9-22 3Z"/><path d="M47 39 36 25l-11 1 5 12 9 12M63 66l5 23M65 89h14"/><circle cx="88" cy="35" r="1" fill="currentColor"/>'
    };
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${paths[kind] || paths.life}</svg>`;
  }
  function eventGlyph(event) {
    if(event.id === 'dinosaurs') return 'dinosaur';
    if(event.id === 'mammals') return 'mammal';
    if(event.id === 'early-life') return 'cell';
    if(event.id === 'plants-land') return 'tree';
    if(event.id === 'ediacaran-life') return 'sea';
    if(event.id === 'early-birds') return 'bird';
    return event.category;
  }
  function evidenceNotes(item, onsetLabel='进入 / 出现的标志') {
    return `${item.boundaryType?`<span class="boundary-type">${escape(item.boundaryType)}</span>`:''}<dl class="evidence-notes"><div><dt>${onsetLabel}</dt><dd>${escape(item.onset||'')}</dd></div></dl><details class="evidence-disclosure"><summary>证据与界线说明</summary><div class="evidence-body"><p>${escape(item.evidence||'')}</p>${item.extended?`<p>${escape(item.extended)}</p>`:''}</div></details>`;
  }
  function renderEvent(scrollToNode = false) {
    const event = events[index];
    $('#event-count').textContent = events.length ? `${String(index+1).padStart(2,'0')} / ${events.length}` : '0 / 0';
    $('#event-prev').disabled = index === 0 || !events.length;
    $('#event-next').disabled = index >= events.length - 1;
    $('#reader-count').textContent = $('#event-count').textContent;
    $('#reader-prev').disabled = $('#event-prev').disabled;
    $('#reader-next').disabled = $('#event-next').disabled;
    $('#event-picker').value = event?.id || '';
    $('#event-picker').disabled = !events.length;
    $('#play-timeline').disabled = events.length < 2;
    if (!event) {
      $('#event-feature').innerHTML = '<div class="empty-state"><strong>这个范围内没有该主题的事件</strong><p>试试「全部」主题，或切换到「宇宙全景」。</p><button id="clear-filter">显示全部主题</button></div>';
      $('#clear-filter').onclick = () => setCategory('all');
      reader.refresh(null);
      stopPlay();
      return;
    }
    $('#event-feature').style.setProperty('--event-color', colors[event.category]);
    $('#event-feature').style.setProperty('--event-glow', colors[event.category]+'20');
    $('#event-feature').innerHTML = `<div class="event-copy"><div class="event-meta"><span class="reader-event-mark" aria-hidden="true">${glyph(eventGlyph(event))}</span><span class="event-date">${escape(event.date)}</span><span class="event-category">${escape(event.era)}</span></div><h3 id="reader-event-title" tabindex="-1">${escape(event.title)}</h3><p>${escape(event.summary)}</p><p class="event-detail">${escape(event.detail)}</p>${evidenceNotes(event)}<div class="event-bottom"><span class="event-fact">↳ ${escape(event.fact)}</span><a class="event-source" href="${escape(event.source)}" target="_blank" rel="noopener noreferrer">查阅来源 ↗</a></div></div>`;
    reader.refresh(event.id);
    timeline?.select(event.id,{follow:scrollToNode});
    updateTourHint();
  }
  function rebuildEvents(preferredId,{reset=true}={}) {
    events = data.events.filter(e => (scope === 'all' || (scope === 'earth' ? e.yearsAgo <= 4540000000 : e.yearsAgo <= 7000000)) && (category === 'all' || e.category === category));
    index = events.findIndex(e=>e.id===preferredId);
    if(index<0&&!reset&&timeline){
      index=events.findIndex(e=>e.yearsAgo<=timeline.view.old&&e.yearsAgo>=timeline.view.young);
      if(index<0&&events.length){const center=(timeline.view.old+timeline.view.young)/2;index=events.reduce((best,e,i)=>Math.abs(e.yearsAgo-center)<Math.abs(events[best].yearsAgo-center)?i:best,0);}
    }
    index=Math.max(0,index);
    $('#event-picker').innerHTML = events.map(e=>`<option value="${escape(e.id)}">${escape(e.title)} · ${escape(e.date)}</option>`).join('');
    timeline?.setEvents(events,{domainOld:scope==='all'?13800000000:scope==='earth'?4540000000:7000000,selectedId:events[index]?.id,reset,fit:false});
    renderEvent(false);
    updateTourHint();
  }
  function tourDelay(){return window.DeepTimeReading.delay(events[index],$('#tour-speed').value);}
  function updateTourHint(){const delay=tourDelay();$('#tour-status').textContent=`${playing?'正在漫游':'停留时长'} · ${Math.round(delay/1000)} 秒 / 项${$('#tour-speed').value==='auto'?'（随内容）':''}`;}
  function stopPlay(){clearTimeout(playTimer);playTimer=null;playing=false;$('#play-icon').textContent='▷';$('#play-label').textContent='自动漫游';$('#play-timeline').setAttribute('aria-pressed','false');updateTourHint();}
  function scheduleNext(){clearTimeout(playTimer);updateTourHint();playTimer=setTimeout(()=>{if(!playing)return;if(index>=events.length-1){stopPlay();return;}step(1);if(index===events.length-1)stopPlay();else scheduleNext();},tourDelay());}
  function step(direction){if(!events.length)return;index=Math.max(0,Math.min(events.length-1,index+direction));renderEvent(true);}
  function setCategory(value){const preferredId=events[index]?.id;stopPlay();category=value;$$('[data-category]').forEach(b=>{b.classList.toggle('active',b.dataset.category===value);b.setAttribute('aria-pressed',String(b.dataset.category===value));});rebuildEvents(preferredId,{reset:false});}
  $$('[data-scope]').forEach(button=>button.onclick=()=>{stopPlay();scope=button.dataset.scope;$$('[data-scope]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});rebuildEvents();});
  $$('[data-category]').forEach(button=>button.onclick=()=>setCategory(button.dataset.category));
  $('#event-prev').onclick=$('#reader-prev').onclick=()=>{stopPlay();step(-1);reader.open();};
  $('#event-next').onclick=$('#reader-next').onclick=()=>{stopPlay();step(1);reader.open();};
  $('#event-picker').onchange=(e)=>{stopPlay();index=events.findIndex(item=>item.id===e.target.value);renderEvent(true);reader.open();};
  $('#play-timeline').onclick=()=>{
    if(playing){stopPlay();return;}
    if(index===events.length-1){index=0;renderEvent(true);}
    reader.open({focus:false});
    playing=true;
    $('#play-icon').textContent='Ⅱ';$('#play-label').textContent='暂停漫游';$('#play-timeline').setAttribute('aria-pressed','true');
    scheduleNext();
  };
  $('#tour-speed').onchange=stopPlay;
  $('#event-feature').addEventListener('focusin',()=>{if(playing)stopPlay();});
  document.addEventListener('toggle',e=>{if(e.target.matches?.('details.evidence-disclosure')&&e.target.open)stopPlay();},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay();});
  function syncFilters(){
    $$('[data-scope]').forEach(b=>{b.classList.toggle('active',b.dataset.scope===scope);b.setAttribute('aria-pressed',String(b.dataset.scope===scope));});
    $$('[data-category]').forEach(b=>{b.classList.toggle('active',b.dataset.category===category);b.setAttribute('aria-pressed',String(b.dataset.category===category));});
  }
  function scrollToTimeline(){timeline.stage.focus({preventScroll:true});$('#linear-timeline').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
  function jumpToEvent(id,range,{preserveView=false}={}){
    const event=data.events.find(e=>e.id===id);if(!event)return;
    stopPlay();
    if(event.yearsAgo>timeline.domain||(range&&range.old>timeline.domain))scope='all';
    if(category!=='all'&&category!==event.category)category='all';
    syncFilters();rebuildEvents(id,{reset:false});
    if(range)timeline.focusRange(range);else if(!preserveView)timeline.focusEvent(id);
    if(!preserveView)scrollToTimeline();
    reader.open();
  }
  function showGeologyRange(unit){
    stopPlay();const range={old:unit.start*1e6,young:unit.end*1e6};
    if(range.old>timeline.domain)scope='all';category='all';syncFilters();
    const first=data.events.find(e=>e.yearsAgo<=range.old&&e.yearsAgo>=range.young);
    rebuildEvents(first?.id,{reset:false});timeline.focusRange(range);scrollToTimeline();
  }

  function formatMa(value){if(value===0)return '至今';if(value>=100)return `${parseFloat((value/100).toFixed(3))} 亿年前`;return `${parseFloat((value*100).toFixed(1))} 万年前`;}
  $('#eon-strip').innerHTML=data.eons.map(e=>`<button data-eon="${e.id}" style="flex:${Math.min(e.start,4540)-e.end};--eon-color:${e.color}" aria-pressed="false" title="${escape(e.name)}"><strong>${escape(e.name)}</strong><small>${escape(e.en)}</small></button>`).join('');
  $('#boundary-guide').textContent=data.geologyNotes.boundaryGuide;
  let selectedEon = data.eons[3];
  function selectPeriod(i){
    stopPlay();const p=selectedEon.periods[i];
    $$('.period-button').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j));});
    $('#period-detail').innerHTML=`<div class="period-detail-heading"><strong>${escape(p.name)}</strong><button class="view-geology" id="period-to-timeline">在主轴查看这段时间 ↗</button></div><p class="world-context"><span>当时的世界</span>${escape(p.world||p.detail)}</p>${evidenceNotes({...p,extended:p.detail},'进入这一时期的标志')}<a class="period-source" href="${escape(p.source)}" target="_blank" rel="noopener noreferrer">查看界线依据 ↗</a>`;
    $('#period-to-timeline').onclick=()=>showGeologyRange(p);
  }
  function selectEon(id){
    stopPlay();
    selectedEon=data.eons.find(e=>e.id===id);
    $$('[data-eon]').forEach(b=>{b.classList.toggle('active',b.dataset.eon===id);b.setAttribute('aria-pressed',String(b.dataset.eon===id));});
    $('#eon-detail').innerHTML=`<h3>${escape(selectedEon.name)}<span>${escape(selectedEon.en)}</span></h3><p>${escape(selectedEon.world||selectedEon.summary)}</p><div class="eon-boundary">${evidenceNotes({...selectedEon,extended:selectedEon.detail},'这个宙从何处开始')}<div class="eon-actions"><button class="view-geology" id="eon-to-timeline">在主轴查看${escape(selectedEon.name)} ↗</button><a class="period-source" href="${escape(selectedEon.source)}" target="_blank" rel="noopener noreferrer">查看界线依据 ↗</a></div></div>`;
    $('#eon-to-timeline').onclick=()=>showGeologyRange(selectedEon);
    $('#period-grid').innerHTML=selectedEon.periods.map((p,i)=>`<button class="period-button" data-period="${i}" aria-pressed="false"><small>${escape(p.era)}</small><strong>${escape(p.name)}</strong><span>${escape(formatMa(p.start))} — ${p.end===0?'今天':escape(formatMa(p.end))}</span></button>`).join('');
    $$('.period-button').forEach(b=>b.onclick=()=>selectPeriod(Number(b.dataset.period)));
    if(selectedEon.periods.length)selectPeriod(0);else $('#period-detail').innerHTML='<strong>行星的童年</strong><span>冥古宙没有本图采用的正式“纪”级分段。地球经历吸积、内部圈层分异，以及早期地壳的形成。上方比例色带从地球形成约 45.4 亿年前起绘制。</span>';
  }
  $$('[data-eon]').forEach(b=>b.onclick=()=>selectEon(b.dataset.eon));

  $('#ice-tabs').innerHTML=iceData.chapters.map((chapter,i)=>`<button data-ice="${i}" aria-pressed="false"><span>${String(i+1).padStart(2,'0')}</span><div><strong>${escape(chapter.title)}</strong><small>${escape(chapter.date)}</small></div></button>`).join('');
  function selectIce(i){stopPlay();const chapter=iceData.chapters[i];$$('[data-ice]').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',String(i===j));});$('#ice-story').innerHTML=`<div class="ice-story-text"><span class="eyebrow">${escape(chapter.range)}</span><h3>${escape(chapter.title)}</h3><p>${escape(chapter.summary)}</p><p>${escape(chapter.detail)}</p>${evidenceNotes(chapter,'进入这一气候阶段的标志')}<a href="${escape(chapter.source)}" target="_blank" rel="noopener noreferrer">阅读地质证据 ↗</a></div><div class="ice-illustration">${glyph('ice')}</div>`;}
  $$('[data-ice]').forEach(b=>b.onclick=()=>selectIce(Number(b.dataset.ice)));
  window.renderRecentClimate($('#recent-climate'),iceData.recent,(range,id)=>{jumpToEvent(id,range);timeline.climate.choose(id);});

  const lifeSteps=[['early-life','微小生命','至少约 35 亿年前','海洋里的微生物，为生命写下最初的篇章。','cell'],['cambrian','海洋的繁盛','约 5.388 亿年前起','动物形态逐渐多样化，演化之树伸展枝桠。','sea'],['dinosaurs','恐龙的时代','约 2.30 亿年前','最早的恐龙走上陆地，漫长的故事刚刚开始。','dinosaur'],['mammals','哺乳动物','约 2.25 亿—2.00 亿年前','早期哺乳形类与恐龙共存，随后不断演化。','mammal'],['homo','人属的出现','约 280 万年前','化石记录中，出现了早期人属的线索。','human'],['homo-sapiens','我们的故事','约 30 万年前','智人在非洲演化，最终走向世界。','human']];
  $('#life-trail').innerHTML=lifeSteps.map(([id,title,date,summary,icon])=>`<button class="life-step" data-jump="${id}"><div class="life-icon">${glyph(icon)}</div><small>${escape(date)}</small><h3>${escape(title)}</h3><p>${escape(summary)}</p><span>探索这个时刻 ↗</span></button>`).join('');
  $$('[data-jump]').forEach(b=>b.onclick=()=>jumpToEvent(b.dataset.jump));

  const calendarEvents={earth:{age:4540000000,label:'地球诞生 · 约 45.4 亿年前'},dinosaur:{age:230000000,label:'恐龙出现 · 约 2.30 亿年前'},sapiens:{age:300000,label:'智人出现 · 约 30 万年前'}};
  function selectCalendar(key){const event=calendarEvents[key];const seconds=Math.floor(365*86400*(1-event.age/13800000000));const date=new Date(Date.UTC(2025,0,1)+seconds*1000);$('#calendar-date').textContent=`${date.getUTCMonth()+1} 月 ${date.getUTCDate()} 日`;$('#calendar-time').textContent=[date.getUTCHours(),date.getUTCMinutes(),date.getUTCSeconds()].map(n=>String(n).padStart(2,'0')).join(':');$('#calendar-caption').textContent=event.label;$('#calendar-months').innerHTML=Array.from({length:12},(_,i)=>`<span class="${i===date.getUTCMonth()?'active':''}">${String(i+1).padStart(2,'0')}</span>`).join('');$$('[data-calendar]').forEach(b=>{b.classList.toggle('active',b.dataset.calendar===key);b.setAttribute('aria-pressed',String(b.dataset.calendar===key));});}
  $$('[data-calendar]').forEach(b=>b.onclick=()=>selectCalendar(b.dataset.calendar));

  const sources = [...data.sources,...iceData.sources,...window.CLIMATE_DATA.sources,{title:'NASA Earth Observatory · Blue Marble',url:'https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/',note:'地球图像为 2002 年卫星合成影像。NASA Goddard；Reto Stöckli、Robert Simmon。'}].filter((s,i,a)=>a.findIndex(x=>x.url===s.url)===i);
  $('#sources-list').innerHTML=sources.map(source=>`<a class="source-item" href="${escape(source.url)}" target="_blank" rel="noopener noreferrer"><strong>${escape(source.title)} ↗</strong><span>${escape(source.note)}</span></a>`).join('');
  const versionNote=document.createElement('p');versionNote.className='image-credit';versionNote.textContent=data.geologyNotes.versionNote;$('#sources-list').before(versionNote);
  const dialog=$('#sources-dialog');
  $$('[data-open-sources]').forEach(b=>b.onclick=()=>{stopPlay();dialog.showModal();});
  $('.close-dialog').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

  function drawStars(){
    const canvas=$('#stars'), ctx=canvas.getContext('2d');if(!ctx)return;
    const rect=canvas.getBoundingClientRect(), ratio=Math.min(devicePixelRatio||1,2);canvas.width=rect.width*ratio;canvas.height=rect.height*ratio;ctx.scale(ratio,ratio);
    let seed=93;const random=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
    for(let i=0;i<210;i++){const x=random()*rect.width,y=random()*rect.height,r=random()*.9+.15,opacity=random()*.5+.1;ctx.fillStyle=`rgba(195,214,222,${opacity})`;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();if(i%53===0){ctx.strokeStyle=`rgba(180,207,212,${opacity*.6})`;ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();}}
  }
  let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(drawStars,120);});
  timeline=new window.DeepTimeTimeline($('#linear-timeline'),{allEvents:data.events,eons:data.eons,onManual:stopPlay,onRelatedEvent:(id,options)=>jumpToEvent(id,null,options),onClimateFocus:(interval)=>{stopPlay();if(interval.start>timeline.domain){scope='all';$$('[data-scope]').forEach(b=>{b.classList.toggle('active',b.dataset.scope==='all');b.setAttribute('aria-pressed',String(b.dataset.scope==='all'));});rebuildEvents(events[index]?.id,{reset:false});}timeline.focusRange({old:interval.start,young:interval.end});},onSelect:(id,follow,openDetails=false)=>{index=events.findIndex(e=>e.id===id);if(index>=0){renderEvent(follow);if(openDetails)reader.open();}}});
  rebuildEvents();selectEon('phanerozoic');selectIce(1);selectCalendar('sapiens');drawStars();
})();
