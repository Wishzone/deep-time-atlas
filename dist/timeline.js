/* Every plotted coordinate uses one linear years-before-present scale per viewport. */
(() => {
  'use strict';
  const S = window.DeepTimeScale;
  const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const color = {cosmos:'#d7c6a1',earth:'#a6c9d1',life:'#bed59d',ice:'#91c8db',human:'#d0ad92'};
  function duration(years) {
    const unit=years>=1e8?1e8:years>=1e4?1e4:1;
    return `${Number((years/unit).toPrecision(4)).toLocaleString('zh-CN',{maximumFractionDigits:4})} ${unit===1e8?'亿':unit===1e4?'万':''}年`;
  }
  function ago(years,resolution=1){
    if(years<.5)return '今天';
    const unit=years>=1e8?1e8:years>=1e4?1e4:1;
    const digits=clamp(Math.ceil(Math.log10(unit/Math.max(1,resolution))),0,8);
    return `${Number((years/unit).toFixed(digits)).toLocaleString('zh-CN',{maximumFractionDigits:digits})} ${unit===1e8?'亿':unit===1e4?'万':''}年前`;
  }
  class DeepTimeTimeline {
    constructor(root, {allEvents,eons,onSelect,onManual,onClimateFocus,onRelatedEvent}) {
      this.root=root;this.allEvents=allEvents;this.eons=eons;this.onSelect=onSelect;this.onManual=onManual;
      this.onRelatedEvent=onRelatedEvent;
      this.events=[];this.domain=13.8e9;this.minSpan=1000;this.view={old:this.domain,young:0};this.history=[];this.selectedId=null;this.follow=true;this.openGroup=null;
      this.stage=this.el('time-map-stage');this.overview=this.el('time-overview');this.pointers=new Map();this.drag=null;this.lastGesture=null;this.suppressClick=false;
      this.climate=new window.TimelineClimate(this,window.CLIMATE_DATA,onClimateFocus);
      this.navigator=new window.TimeNavigator(this);
      this.bindControls();this.bindGestures();
      this.observer=new ResizeObserver(()=>this.render());this.observer.observe(this.stage);
    }
    el(id){return this.root.querySelector('#'+id);}
    get span(){return this.view.old-this.view.young;}
    bounds(){const width=this.stage.clientWidth;const pad=width<500?22:38;return {width,pad,plot:Math.max(1,width-2*pad)};}
    remember(){const last=this.history.at(-1);if(!last||last.old!==this.view.old||last.young!==this.view.young)this.history.push({...this.view});if(this.history.length>40)this.history.shift();}
    change(view,{remember=false}={}) {if(remember)this.remember();this.view=S.normalizeView(view,this.domain,this.minSpan);this.openGroup=null;this.render();}
    setEvents(events,{domainOld,selectedId,reset=true,fit=false}){
      this.events=events;this.selectedId=selectedId;this.domain=domainOld;
      if(reset){this.history=[];this.view={old:this.domain,young:0};this.openGroup=null;if(fit&&events.length)this.view=S.fitAges(events.map(e=>e.yearsAgo),this.domain,this.minSpan);}
      else {this.view=S.normalizeView(this.view,this.domain,this.minSpan);this.openGroup=null;}
      this.render();
    }
    select(id,{follow=false}={}){this.selectedId=id;if(follow&&this.follow)this.focusEvent(id);else this.render();this.updateSelectionNote();}
    updateSelectionNote(){
      const note=document.getElementById('event-view-note');if(!note)return;
      const event=this.events.find(e=>e.id===this.selectedId);
      const outside=event&&(event.yearsAgo>this.view.old||event.yearsAgo<this.view.young);
      note.hidden=!outside;
      // Clear stale prose as well as hiding it: layout changes can reveal the reading panel again.
      note.textContent=outside?`所选记录「${event.title}」位于当前视窗之外。视窗已保留，可用「定位所选」查看该记录的年代。`:'';
    }
    focusEvent(id){
      const event=this.events.find(e=>e.id===id);if(!event)return;
      const distances=this.events.map(e=>Math.abs(e.yearsAgo-event.yearsAgo)).filter(n=>n>0);
      const nearest=distances.length?Math.min(...distances):this.domain/8;
      const targetSpan=clamp(nearest*7,this.minSpan,this.domain);
      const inView=event.yearsAgo<=this.view.old&&event.yearsAgo>=this.view.young;
      // Preserve a closer inspection; automatically zoom when entering a dense region.
      const span=inView?Math.min(targetSpan,this.span):targetSpan;
      this.change({old:event.yearsAgo+span*.5,young:event.yearsAgo-span*.5},{remember:true});
    }
    focusRange(range){const padding=Math.max((range.old-range.young)*.16,this.minSpan*.1);this.change({old:range.old+padding,young:range.young-padding},{remember:true});}
    preferredAnchor(){const e=this.events.find(item=>item.id===this.selectedId);return e&&e.yearsAgo<=this.view.old&&e.yearsAgo>=this.view.young?clamp((this.view.old-e.yearsAgo)/this.span,0,1):.5;}
    zoom(factor,ratio=.5,remember=true){this.onManual();this.change(S.zoomView(this.view,factor,ratio,this.domain,this.minSpan),{remember});}
    pan(delta,remember=true){this.onManual();this.change(S.panView(this.view,delta,this.domain,this.minSpan),{remember});}
    bindControls(){
      this.el('view-reset').onclick=()=>{this.onManual();this.change({old:this.domain,young:0},{remember:true});};
      this.el('view-back').onclick=()=>{const previous=this.history.pop();if(previous){this.onManual();this.change(previous);}};
      this.el('view-fit').onclick=()=>{this.onManual();if(this.events.length)this.change(S.fitAges(this.events.map(e=>e.yearsAgo),this.domain,this.minSpan),{remember:true});};
      this.el('locate-event').onclick=()=>{this.onManual();this.focusEvent(this.selectedId);};
      this.el('follow-event').onclick=()=>{this.follow=!this.follow;this.el('follow-event').setAttribute('aria-pressed',String(this.follow));this.el('follow-event').querySelector('span').textContent=this.follow?'✓':'○';};
      this.stage.addEventListener('keydown',e=>{
        if(e.target!==this.stage)return;
        if(['+','=','-','_','ArrowLeft','ArrowRight','Home'].includes(e.key))e.preventDefault();
        if(e.key==='+'||e.key==='=')this.zoom(2);
        if(e.key==='-'||e.key==='_')this.zoom(.5);
        if(e.key==='ArrowLeft')this.pan(this.span*.2);
        if(e.key==='ArrowRight')this.pan(-this.span*.2);
        if(e.key==='Home'){this.onManual();this.change({old:this.domain,young:0},{remember:true});}
      });
    }
    bindGestures(){
      this.stage.addEventListener('wheel',e=>{
        e.preventDefault();this.onManual();
        const now=performance.now();if(!this.lastWheel||now-this.lastWheel>250)this.remember();this.lastWheel=now;
        const {pad,plot}=this.bounds();const ratio=clamp((e.clientX-this.stage.getBoundingClientRect().left-pad)/plot,0,1);
        const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?this.stage.clientHeight:1);
        this.zoom(Math.exp(clamp(-dy*.005,-.65,.65)),ratio,false);
      },{passive:false});
      this.stage.addEventListener('pointerdown',e=>{
        if(e.button!==0||e.target.closest('button'))return;
        this.onManual();this.remember();this.el('time-cursor').hidden=true;
        this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});this.stage.setPointerCapture(e.pointerId);
        this.lastGesture=this.gesture();this.drag={x:e.clientX,y:e.clientY,moved:false};this.stage.classList.add('is-dragging');
      });
      this.stage.addEventListener('pointermove',e=>{
        if(!this.pointers.has(e.pointerId)){
          if(e.pointerType==='mouse'&&!e.target.closest('button')){
            const {pad,plot}=this.bounds(), x=clamp(e.clientX-this.stage.getBoundingClientRect().left,pad,pad+plot),cursor=this.el('time-cursor');
            cursor.hidden=false;cursor.style.left=x+'px';cursor.querySelector('span').textContent=ago(S.ageAt(x-pad,this.view,plot),this.span/plot);cursor.classList.toggle('near-right',x>this.stage.clientWidth*.7);
          }return;
        }
        const {pad,plot}=this.bounds(), left=this.stage.getBoundingClientRect().left;
        this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const now=this.gesture(),prev=this.lastGesture;
        if(this.drag&&Math.hypot(e.clientX-this.drag.x,e.clientY-this.drag.y)>4)this.drag.moved=true;
        if(prev&&now){
          let view=this.view;
          if(now.distance&&prev.distance)view=S.zoomView(view,now.distance/prev.distance,clamp((prev.x-left-pad)/plot,0,1),this.domain,this.minSpan);
          view=S.panView(view,(now.x-prev.x)*(view.old-view.young)/plot,this.domain,this.minSpan);
          this.change(view);
        }
        this.lastGesture=now;
      });
      const end=e=>{this.pointers.delete(e.pointerId);this.lastGesture=this.gesture();if(!this.pointers.size){this.stage.classList.remove('is-dragging');if(this.drag?.moved){this.suppressClick=true;setTimeout(()=>this.suppressClick=false,0);}this.drag=null;}};
      this.stage.addEventListener('pointerup',end);this.stage.addEventListener('pointercancel',end);
      this.stage.addEventListener('pointerleave',()=>{this.el('time-cursor').hidden=true;});
      this.stage.addEventListener('click',e=>{if(this.suppressClick){e.preventDefault();e.stopImmediatePropagation();}},true);
      this.stage.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;const {pad,plot}=this.bounds();this.zoom(3,clamp((e.clientX-this.stage.getBoundingClientRect().left-pad)/plot,0,1));});
    }
    gesture(){const points=[...this.pointers.values()];if(!points.length)return null;if(points.length===1)return {x:points[0].x,distance:0};return {x:(points[0].x+points[1].x)/2,distance:Math.max(1,Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y))};}
    groupLayout(plot,pad,width){
      let gap=width<500?38:28, groups,layout;
      for(let trial=0;trial<8;trial++){
        groups=S.groupEvents(this.events,this.view,plot,gap);const lanes=[-Infinity,-Infinity,-Infinity];let fits=true;
        layout=groups.map(g=>{
          const many=g.events.length>1,title=many?`${g.events.length} 个事件`:g.events[0].title;
          const labelWidth=Math.min(width<500?132:172,Math.max(many?108:110,title.length*12+26),plot);
          const x=pad+g.x,left=clamp(x-labelWidth/2,pad,pad+plot-labelWidth);
          let lane=lanes.findIndex(end=>left>=end+9);if(lane<0){fits=false;lane=lanes.indexOf(Math.min(...lanes));}
          lanes[lane]=left+labelWidth;
          return {g,title,x,left,width:labelWidth,top:16+lane*57,lane};
        });
        if(fits)break;gap*=1.45;
      }
      return layout;
    }
    openCluster(group){
      this.onManual();const spread=group.maxAge-group.minAge;
      let next=S.fitAges(group.events.map(e=>e.yearsAgo),this.domain,this.minSpan,.16);
      // Equal or unresolved representative ages must remain at one true position.
      if(spread===0||this.span<=this.minSpan*1.00001){this.openGroup=group;this.renderCluster();return;}
      if((next.old-next.young)>=this.span*.8){
        const median=group.events[Math.floor(group.events.length/2)].yearsAgo,span=this.span*.45;
        next=S.normalizeView({old:median+span/2,young:median-span/2},this.domain,this.minSpan);
      }
      this.change(next,{remember:true});const selected=group.events.find(e=>e.yearsAgo<=next.old&&e.yearsAgo>=next.young);if(selected)this.onSelect(selected.id,false,false);this.stage.focus({preventScroll:true});
    }
    renderCluster(){
      const panel=this.el('time-cluster-panel'),focused=panel.contains(document.activeElement)?document.activeElement.dataset.pick:null;panel.hidden=!this.openGroup;if(!this.openGroup){panel.innerHTML='';return;}
      const group=this.openGroup;
      panel.innerHTML=`<div><strong>${group.minAge===group.maxAge?'同一代表年代':'这些事件在当前尺度内重叠'} · ${ago(group.age)}</strong><button aria-label="关闭重叠事件列表">×</button></div><p>点位保留在真实年代上，选择一项阅读详情。</p><div class="cluster-options">${group.events.map(e=>`<button data-pick="${esc(e.id)}">${esc(e.title)}<small>${esc(e.date)}</small></button>`).join('')}</div>`;
      panel.querySelector('[aria-label]').onclick=()=>{this.openGroup=null;this.renderCluster();this.stage.focus({preventScroll:true});};
      panel.querySelectorAll('[data-pick]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.pick===this.selectedId));b.onclick=()=>{this.onSelect(b.dataset.pick,false,true);};if(b.dataset.pick===focused)b.focus({preventScroll:true});});
    }
    backgroundBands(){return window.DeepTimeGeology.bands(this.eons,this.view,this.bounds().plot);}
    render(){
      // Keep the reading panel truthful even while a responsive layout temporarily hides the plot.
      this.updateSelectionNote();
      const {width,pad,plot}=this.bounds();if(!width)return;
      this.stage.dataset.old=this.view.old;this.stage.dataset.young=this.view.young;
      const visible=this.events.filter(e=>e.yearsAgo>=this.view.young&&e.yearsAgo<=this.view.old), selected=this.events.find(e=>e.id===this.selectedId);
      this.el('view-span').textContent='当前跨度 '+duration(this.span);
      const zoom=this.domain/this.span;
      this.el('view-zoom').textContent=(zoom>=1000?Math.round(zoom).toLocaleString('zh-CN'):Number(zoom.toFixed(1)))+'×';
      this.el('view-old').textContent=ago(this.view.old,this.span/1000);this.el('view-young').textContent=ago(this.view.young,this.span/1000);
      this.el('view-status').textContent=`视窗内 ${visible.length} / ${this.events.length} 个事件`;
      this.el('view-back').disabled=!this.history.length;this.el('view-fit').disabled=!this.events.length;this.el('locate-event').disabled=!selected;
      this.el('time-map-empty').hidden=visible.length>0;
      const tickSet=S.ticks(this.view,Math.max(plot,300)),step=tickSet.step,ticks=tickSet.ticks.map(t=>({age:t.age,x:S.xFor(t.age,this.view,plot)}));const layout=this.groupLayout(plot,pad,width);
      const climate=this.climate.render({width,pad,plot});
      this.stage.style.height=(climate.height+8)+'px';
      const svg=this.el('time-map-svg');svg.style.height=climate.height+'px';svg.setAttribute('viewBox',`0 0 ${width} ${climate.height}`);
      svg.innerHTML=`<defs><clipPath id="time-plot-clip"><rect x="${pad}" y="0" width="${plot}" height="${climate.height}"/></clipPath></defs><g clip-path="url(#time-plot-clip)">${climate.shade}${ticks.map(t=>`<line x1="${pad+t.x}" x2="${pad+t.x}" y1="8" y2="206" stroke="#7596a414"/><line x1="${pad+t.x}" x2="${pad+t.x}" y1="205" y2="213" stroke="#7596a48a"/>`).join('')}<line x1="${pad}" x2="${pad+plot}" y1="205" y2="205" stroke="#608190"/>${layout.map(l=>`<path d="M ${l.x} 205 L ${l.x} ${l.top+46} L ${clamp(l.x,l.left+8,l.left+l.width-8)} ${l.top+46}" fill="none" stroke="${l.g.events.some(e=>e.id===this.selectedId)?'#c7dfb6aa':'#6b8a9855'}"/>${l.g.events.length>1?`<line x1="${pad+S.xFor(l.g.maxAge,this.view,plot)}" x2="${pad+S.xFor(l.g.minAge,this.view,plot)}" y1="198" y2="198" stroke="#8db5c5" stroke-width="2"/>`:''}`).join('')}${visible.map(e=>`<circle data-event="${esc(e.id)}" data-age="${e.yearsAgo}" cx="${pad+S.xFor(e.yearsAgo,this.view,plot)}" cy="205" r="${e.id===this.selectedId?5:2.8}" fill="${color[e.category]}" ${e.id===this.selectedId?'stroke="#e5f1d6" stroke-width="1.4"':''}/>`).join('')}${this.backgroundBands().filter(b=>b.old>=this.view.young&&b.young<=this.view.old).map(b=>{const x1=pad+S.xFor(Math.min(b.old,this.view.old),this.view,plot),x2=pad+S.xFor(Math.max(b.young,this.view.young),this.view,plot);return `<rect x="${x1}" y="259" width="${Math.max(0,x2-x1)}" height="24" fill="${b.color}" opacity=".2"/>${x2-x1>50?`<text x="${(x1+x2)/2}" y="275" text-anchor="middle" fill="${b.color}" font-size="10">${b.name}</text>`:''}`;}).join('')}</g>${climate.tracks}${ticks.filter(t=>t.x>12&&t.x<plot-12).map(t=>`<text x="${pad+t.x}" y="233" text-anchor="middle" fill="#8da5ae" font-size="10">${ago(t.age,step/10)}</text>`).join('')}<text x="${pad}" y="250" fill="#59727d" font-size="9">年代背景 · 刻度间隔 ${duration(step)}</text>`;
      const labels=this.el('time-map-labels');
      labels.innerHTML=layout.map((l,i)=>`<button class="time-node ${l.g.events.length>1?'is-cluster':''} ${l.g.events.some(e=>e.id===this.selectedId)?'is-selected':''}" data-group="${i}" aria-pressed="${l.g.events.some(e=>e.id===this.selectedId)}" style="left:${l.left}px;top:${l.top}px;width:${l.width}px" aria-label="${esc(l.g.events.length>1?l.g.events.length+' 个事件，'+ago(l.g.maxAge)+'至'+ago(l.g.minAge)+'，点击展开':l.g.events[0].title+'，'+l.g.events[0].date)}"><strong>${esc(l.title)}${l.g.events.length>1?'<span>＋</span>':''}</strong><small>${esc(l.g.events.length>1?(l.g.minAge===l.g.maxAge?ago(l.g.age):duration(l.g.maxAge-l.g.minAge)+'内'):l.g.events[0].date)}</small></button>`).join('');
      labels.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{if(this.suppressClick)return;const group=layout[Number(b.dataset.group)].g;if(group.events.length>1)this.openCluster(group);else {this.onManual();this.onSelect(group.events[0].id,true,true);}});
      labels.insertAdjacentHTML('beforeend',climate.buttons);this.climate.bindButtons(labels);
      this.renderOverview();this.renderCluster();
    }
    renderOverview(){this.navigator.render();}
  }
  window.DeepTimeTimeline=DeepTimeTimeline;
})();
