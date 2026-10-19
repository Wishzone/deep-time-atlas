/* Climate ranges share the main timeline's linear projection and viewport. */
(() => {
  'use strict';
  const S=window.DeepTimeScale;
  const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const palette={icehouse:'#819ac9',glacial:'#79c9e7',interglacial:'#e5b37b',cold:'#b5a0dc'};
  const names={icehouse:'长期冰室 / 冰川旋回',glacial:'冰期 / 冰川扩张',interglacial:'间冰期',cold:'短暂冷事件'};
  const age=n=>n===0?'今天':length(n)+'前';
  function length(n){const unit=n>=1e8?1e8:n>=1e4?1e4:1;return Number((n/unit).toPrecision(5)).toLocaleString('zh-CN',{maximumFractionDigits:5})+(unit===1e8?' 亿年':unit===1e4?' 万年':' 年');}
  class TimelineClimate {
    constructor(timeline,data,onFocus){
      this.timeline=timeline;this.intervals=data.intervals;this.onFocus=onFocus;this.enabled=true;this.selected=null;this.showShortIntervals=false;
      this.controls=document.createElement('div');this.controls.className='climate-controls';
      this.controls.innerHTML=`<button id="climate-toggle" aria-pressed="true"><span>✓</span> 气候叠加</button><div class="climate-legend" aria-label="气候区间颜色图例">${Object.entries(names).map(([kind,name])=>`<span><i style="--climate-color:${palette[kind]}"></i>${name}</span>`).join('')}</div><button id="climate-short-toggle" class="climate-short-toggle" aria-expanded="false" aria-controls="time-map-svg" hidden>展开短区间</button>`;
      timeline.stage.before(this.controls);
      this.panel=document.createElement('section');this.panel.className='climate-panel';this.panel.setAttribute('aria-label','气候区间详情');
      this.panel.innerHTML=`<div class="climate-picker-row"><label for="climate-picker">查看气候区间</label><select id="climate-picker"><option value="">选择一段，自动放大…</option>${this.intervals.map(i=>`<option value="${esc(i.id)}">${esc(i.title)} · ${age(i.start)}—${age(i.end)}</option>`).join('')}</select><button id="climate-focus" hidden>放大此段 ↗</button></div><div id="climate-detail" aria-live="polite"></div><p class="climate-scale-note">当前尺度下过短的区间默认收起，可用「展开短区间」或菜单查看；选中区间始终显示。已绘制色带保留真实长度，与上方事件共用年代。颜色区分类型，重叠区间自动分行；行的位置不代表气候类型。边缘箭头表示延续至视窗外，虚线边界表示近似年代。未着色处不等于间冰期，颜色不表示温度数值。</p>`;
      timeline.root.append(this.panel);
      this.controls.querySelector('button').onclick=()=>{this.setEnabled(!this.enabled);timeline.render();};
      this.controls.querySelector('#climate-short-toggle').onclick=()=>{timeline.onManual();this.showShortIntervals=!this.showShortIntervals;timeline.render();};
      this.panel.querySelector('select').onchange=e=>{this.choose(e.target.value);if(this.selected)this.onFocus(this.selected);};
      this.panel.querySelector('#climate-focus').onclick=()=>{if(this.selected)this.onFocus(this.selected);};
      this.drawDetail();
    }
    setEnabled(enabled){this.enabled=enabled;this.controls.querySelector('button').setAttribute('aria-pressed',String(enabled));this.controls.querySelector('button span').textContent=enabled?'✓':'○';this.panel.hidden=!enabled;}
    choose(id){this.selected=this.intervals.find(i=>i.id===id)||null;this.setEnabled(true);this.panel.querySelector('select').value=this.selected?.id||'';this.drawDetail();this.timeline.render();}
    drawDetail(){
      const i=this.selected,detail=this.panel.querySelector('#climate-detail');this.panel.querySelector('#climate-focus').hidden=!i;
      if(!i){detail.innerHTML='<p class="climate-intro">将冰川的进退，放回生命演化的同一张图里。点击色带阅读证据；太窄的区间可从上方菜单直接放大。</p>';return;}
      const related=this.timeline.allEvents.filter(e=>e.yearsAgo<=i.start&&e.yearsAgo>=i.end&&['life','human'].includes(e.category));
      const life=window.LIFE_CONTEXT?.[i.id];
      const neighbor=(id,label)=>{
        const event=this.timeline.allEvents.find(e=>e.id===id);
        return event?`<button data-climate-event="${esc(event.id)}"><span>${label}</span><strong>${esc(event.title)}</strong><small>${esc(event.date)}</small> ↗</button>`:'';
      };
      const lifeHTML=life?`<section class="life-context" aria-label="当时的生命"><h5>当时的生命</h5><p>${esc(life.world)}</p><ul class="life-residents">${(life.residents||[]).map(resident=>`<li><strong>${esc(resident.name)}</strong><p>${esc(resident.description)}</p>${resident.source?`<a href="${esc(resident.source)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(resident.name)}：查阅生命证据">生命证据 ↗</a>`:''}</li>`).join('')}</ul>${life.change?`<p class="life-context-change">${esc(life.change)}</p>`:''}<div class="life-context-nav">${neighbor(life.beforeId,'此前参考')}${neighbor(life.afterId,'此后参考')}</div></section>`:'';
      const overlap=i.end<this.timeline.view.old&&i.start>this.timeline.view.young;
      detail.innerHTML=`<div class="climate-range-heading"><div><span class="climate-kind" style="color:${palette[i.kind]}">${esc(names[i.kind])}</span><h4>${esc(i.title)}</h4></div><p>${i.approximate?'约 ':''}${age(i.start)} — ${age(i.end)}<strong>${i.end===0?'延续至今 · 已':'区间跨度约 '}${length(i.start-i.end)}</strong></p></div><p class="climate-weather">${esc(i.detail)}</p><dl class="evidence-notes"><div><dt>进入标志</dt><dd>${esc(i.onset)}</dd></div></dl>${lifeHTML}${related.length?`<div class="climate-connections"><span>本段的新出现记录</span>${related.map(e=>`<button data-climate-event="${esc(e.id)}">${esc(e.title)} <small>${esc(e.date)}</small> ↗</button>`).join('')}</div>`:''}<p class="climate-relation-note">“当时的生命”描述存续的生物与生态背景；新出现记录取已收录节点的代表年代。时间重合本身不能证明气候是演化变化的直接原因。</p><details class="evidence-disclosure"><summary>证据与年代依据</summary><div class="evidence-body"><dl class="evidence-notes"><div><dt>气候证据与界线</dt><dd>${esc(i.evidence)}</dd></div></dl>${life?.sources?.length?`<div class="life-context-sources"><strong>生命背景来源</strong>${life.sources.map(source=>`<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>${source.note?`<p>${esc(source.note)}</p>`:''}`).join('')}</div>`:''}</div></details><div class="climate-detail-footer"><span id="climate-view-note">${overlap?'选中区间已在图中突出显示':'选中区间位于当前视窗之外，可点击「放大此段」'}</span><a href="${esc(i.source)}" target="_blank" rel="noopener noreferrer">查阅气候依据 ↗</a></div>`;
      detail.querySelectorAll('[data-climate-event]').forEach(b=>b.onclick=()=>this.timeline.onRelatedEvent(b.dataset.climateEvent,{preserveView:true}));
    }
    render({pad,plot,width}){
      const shortToggle=this.controls?.querySelector('#climate-short-toggle');
      if(!this.enabled){if(shortToggle)shortToggle.hidden=true;return {shade:'',tracks:'',buttons:'',height:302};}
      // Pack only the visible intervals. Row assignment changes height, never time coordinates.
      const candidates=this.intervals.map(i=>({i,p:S.projectInterval(i,this.timeline.view,plot)})).filter(v=>v.p)
        .sort((a,b)=>b.i.start-a.i.start||a.i.end-b.i.end||a.i.id.localeCompare(b.i.id));
      const shortCount=candidates.filter(({i,p})=>p.width<12&&i.id!==this.selected?.id).length;
      if(shortToggle){
        shortToggle.hidden=shortCount===0;
        shortToggle.textContent=`${this.showShortIntervals?'收起':'展开'}短区间（${shortCount}）`;
        shortToggle.setAttribute('aria-expanded',String(Boolean(this.showShortIntervals)));
        shortToggle.title=this.showShortIntervals?'按真实宽度绘制全部区间；点击收起过短区间':'展开当前尺度下过短的区间，仍按真实宽度绘制；也可从菜单选择并放大';
      }
      const projected=candidates.filter(({i,p})=>this.showShortIntervals||p.width>=12||i.id===this.selected?.id);
      const ends=[];
      projected.forEach(item=>{
        let row=ends.findIndex(end=>item.p.old<=end);if(row<0)row=ends.length;
        ends[row]=item.p.young;item.row=row;
      });
      const rowCount=ends.length,height=projected.length?306+rowCount*24:320;
      let shade='',tracks=projected.length?`<text x="${pad}" y="298" fill="#8ea9af" font-size="10">气候区间 · 与上方共用时间刻度</text>`:'',buttons='';
      for(let row=0;row<rowCount;row++){
        const y=306+row*24;
        tracks+=`<line data-climate-row="${row}" x1="${pad}" x2="${pad+plot}" y1="${y+10}" y2="${y+10}" stroke="#7c9ead16"/>`;
      }
      projected.forEach(({i,p,row})=>{
        const x=pad+p.x,right=x+p.width,y=306+row*24,c=palette[i.kind],selected=this.selected?.id===i.id;
        const continuation=[p.clippedOld?'向更早年代延续至视窗外':'',p.clippedYoung?'向较近年代延续至视窗外':'',i.end===0?'延续至今天':''].filter(Boolean).join('；');
        const description=`${i.title} · ${age(i.start)}—${age(i.end)}${continuation?'；'+continuation:''}`;
        if(i.kind!=='icehouse'||selected)shade+=`<rect data-climate-shade="${esc(i.id)}" x="${x}" y="5" width="${p.width}" height="200" fill="${c}" opacity="${selected ? .14 : .035}"/>`;
        if(selected){
          if(!p.clippedOld)shade+=`<path data-climate-guide="${esc(i.id)}" data-side="old" d="M ${x} 4 V ${y+20}" stroke="${c}" stroke-opacity=".5" stroke-dasharray="3 4" fill="none"/>`;
          if(!p.clippedYoung)shade+=`<path data-climate-guide="${esc(i.id)}" data-side="young" d="M ${right} 4 V ${y+20}" stroke="${c}" stroke-opacity=".5" stroke-dasharray="3 4" fill="none"/>`;
        }
        // Never apply a minimum visual width: even a subpixel range retains its true duration.
        tracks+=`<rect class="climate-range" data-climate="${esc(i.id)}" data-row="${row}" data-start="${i.start}" data-end="${i.end}" data-clipped-old="${p.clippedOld}" data-clipped-young="${p.clippedYoung}" x="${x}" y="${y}" width="${p.width}" height="20" fill="${c}" fill-opacity="${selected ? .52 : .27}"><title>${esc(description)}</title></rect>`;
        if(p.width>=1){
          const border=`stroke="${c}" stroke-opacity="${selected ? .95 : .55}" stroke-width=".7" fill="none" ${i.approximate?'stroke-dasharray="3 2"':''}`;
          tracks+=`<path d="M ${x} ${y} H ${right} M ${x} ${y+20} H ${right}" ${border}/>`;
          if(!p.clippedOld)tracks+=`<path data-climate-boundary="${esc(i.id)}" data-side="old" d="M ${x} ${y} V ${y+20}" ${border}/>`;
          if(!p.clippedYoung)tracks+=`<path data-climate-boundary="${esc(i.id)}" data-side="young" d="M ${right} ${y} V ${y+20}" ${border}/>`;
          // Keep tiny clipped ranges open-ended; an arrow must not enlarge a short duration.
          if(p.width>=12){
            const depth=Math.min(5,p.width/3);
            if(p.clippedOld)tracks+=`<path data-climate-continuation="${esc(i.id)}" data-side="old" d="M ${x+depth} ${y+6} L ${x} ${y+10} L ${x+depth} ${y+14}" stroke="${c}" stroke-width="1" stroke-linejoin="round" fill="none"/>`;
            if(p.clippedYoung)tracks+=`<path data-climate-continuation="${esc(i.id)}" data-side="young" d="M ${right-depth} ${y+6} L ${right} ${y+10} L ${right-depth} ${y+14}" stroke="${c}" stroke-width="1" stroke-linejoin="round" fill="none"/>`;
          }
        }
        const label=(i.shortTitle||i.title)+(i.end===0&&!/至今|今天/.test(i.shortTitle||i.title)?' · 至今':'');
        const labelWidth=Array.from(label).reduce((total,char)=>total+(char.charCodeAt(0)>255?11:6),0)+20;
        if(p.width>=12)buttons+=`<button class="climate-band-button ${selected?'is-selected':''}" data-climate-pick="${esc(i.id)}" style="left:${x}px;top:${y}px;width:${p.width}px;--climate-color:${c}" title="${esc(description)}" aria-label="${esc(description)}，查看进入标志、当时的生命和证据" aria-pressed="${selected}">${p.width>=labelWidth?esc(label):''}</button>`;
      });
      if(!projected.length)tracks+=`<text x="${width/2}" y="307" fill="#718a94" font-size="11" text-anchor="middle">${candidates.length?`${shortCount} 段短区间已收起，可展开查看`:'当前视窗暂无已收录气候区间'}</text>`;
      const note=this.panel.querySelector('#climate-view-note');if(note)note.textContent=projected.some(v=>v.i.id===this.selected?.id)?'选中区间已在图中突出显示':'选中区间位于当前视窗之外，可点击「放大此段」';
      return {shade,tracks,buttons,height};
    }
    bindButtons(root){root.querySelectorAll('[data-climate-pick]').forEach(b=>b.onclick=()=>{const id=b.dataset.climatePick;this.timeline.onManual();this.choose(id);root.querySelector(`[data-climate-pick="${id}"]`)?.focus({preventScroll:true});});}
  }
  window.TimelineClimate=TimelineClimate;
})();
