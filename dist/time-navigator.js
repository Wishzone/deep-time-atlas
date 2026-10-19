/* The same window controls both duration (edges) and position (middle). */
(() => {
  'use strict';
  const S=window.DeepTimeScale;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const colors={cosmos:'#d7c6a1',earth:'#a6c9d1',life:'#bed59d',ice:'#91c8db',human:'#d0ad92'};
  function age(n){
    if(n<.5)return '今天';
    const unit=n>=1e8?1e8:n>=1e4?1e4:1;
    return Number((n/unit).toPrecision(6)).toLocaleString('zh-CN',{maximumFractionDigits:6})+(unit===1e8?' 亿年前':unit===1e4?' 万年前':' 年前');
  }
  class TimeNavigator {
    constructor(timeline){
      this.timeline=timeline;this.root=timeline.overview;this.drag=null;this.forceGlobal=false;
      this.parts={old:timeline.el('overview-start'),young:timeline.el('overview-end'),move:timeline.el('overview-window')};
      this.root.addEventListener('pointerdown',e=>this.start(e));
      this.root.addEventListener('pointermove',e=>this.move(e));
      this.root.addEventListener('pointerup',e=>this.end(e,false));
      this.root.addEventListener('pointercancel',e=>this.end(e,true));
      this.root.addEventListener('lostpointercapture',e=>this.end(e,true));
      Object.entries(this.parts).forEach(([part,element])=>element.addEventListener('keydown',e=>this.key(e,part)));
      timeline.el('overview-context').onclick=()=>{timeline.onManual();this.forceGlobal=!this.forceGlobal;this.render();};
    }
    geometry(){
      const width=this.root.clientWidth,pad=18,plot=Math.max(1,width-pad*2);
      const range=this.drag?.range||S.overviewWindow(this.timeline.view,this.timeline.domain,plot,this.forceGlobal,this.timeline.minSpan);
      return {width,pad,plot,range};
    }
    start(event){
      if(event.button!==0||this.drag)return;
      event.preventDefault();
      const t=this.timeline,g=this.geometry(),rect=this.root.getBoundingClientRect();
      const part=event.target.closest('[data-overview-drag]')?.dataset.overviewDrag||'move';
      const original={...t.view},history=t.history.slice();
      t.onManual();t.remember();
      if(!event.target.closest('[data-overview-drag]')){
        const center=S.ageAt(clamp(event.clientX-rect.left-g.pad,0,g.plot),g.range,g.plot);
        t.change({old:center+t.span/2,young:center-t.span/2});
      }
      this.drag={part,pointerId:event.pointerId,startX:event.clientX,view:{...t.view},original,history,range:g.range,plot:g.plot};
      this.root.setPointerCapture(event.pointerId);
      this.root.classList.add('is-adjusting');
      this.parts[part].focus({preventScroll:true});
      this.render();
    }
    move(event){
      const d=this.drag;if(!d||event.pointerId!==d.pointerId)return;
      const t=this.timeline,delta=(event.clientX-d.startX)/d.plot*(d.range.old-d.range.young);
      const next=d.part==='move'?S.panView(d.view,-delta,t.domain,t.minSpan):S.resizeView(d.view,d.part,d.view[d.part]-delta,t.domain,t.minSpan);
      const top=this.root.getBoundingClientRect().top;
      t.change(next);
      // Climate rows can collapse while dragging; keep the grabbed handle under the pointer.
      const shift=this.root.getBoundingClientRect().top-top;
      if(Math.abs(shift)>.5)window.scrollBy?.({top:shift,behavior:'instant'});
    }
    end(event,cancelled){
      const d=this.drag;if(!d||event.pointerId!==d.pointerId)return;
      this.drag=null;this.root.classList.remove('is-adjusting');
      if(this.root.hasPointerCapture(event.pointerId))this.root.releasePointerCapture(event.pointerId);
      const t=this.timeline;
      if(cancelled){t.history=d.history;t.change(d.original);}
      else{
        if(t.view.old===d.original.old&&t.view.young===d.original.young)t.history=d.history;
        t.render();
      }
    }
    key(event,part){
      if(!['ArrowLeft','ArrowRight','Home','End','Escape'].includes(event.key))return;
      if(event.key==='Escape'){if(this.drag){event.preventDefault();this.end({pointerId:this.drag.pointerId},true);}return;}
      event.preventDefault();const t=this.timeline,step=Math.max(1,t.span*(event.shiftKey ? .25 : .05));
      let next;
      if(part==='move'){
        if(event.key==='Home')next={old:t.domain,young:t.domain-t.span};
        else if(event.key==='End')next={old:t.span,young:0};
        else next=S.panView(t.view,event.key==='ArrowLeft'?step:-step,t.domain,t.minSpan);
      }else{
        let target=t.view[part]+(event.key==='ArrowLeft'?step:-step);
        if(event.key==='Home')target=part==='old'?t.domain:t.view.old-t.minSpan;
        if(event.key==='End')target=part==='old'?t.view.young+t.minSpan:0;
        next=S.resizeView(t.view,part,target,t.domain,t.minSpan);
      }
      t.onManual();t.change(next,{remember:!event.repeat});
    }
    render(){
      const t=this.timeline,g=this.geometry();if(!g.width)return;
      const {range,pad,plot,width}=g;
      const x1=pad+S.xFor(t.view.old,range,plot),x2=pad+S.xFor(t.view.young,range,plot);
      const left=clamp(x1,pad,pad+plot),right=clamp(x2,pad,pad+plot);
      const svg=t.el('time-overview-svg');svg.setAttribute('viewBox',`0 0 ${width} 58`);
      svg.innerHTML=`<rect x="${pad}" y="11" width="${plot}" height="36" rx="3" fill="#071217"/>${t.events.filter(e=>e.yearsAgo<=range.old&&e.yearsAgo>=range.young).map(e=>`<line x1="${pad+S.xFor(e.yearsAgo,range,plot)}" x2="${pad+S.xFor(e.yearsAgo,range,plot)}" y1="21" y2="37" stroke="${colors[e.category]}" opacity=".7"/>`).join('')}<rect x="${left}" y="10" width="${Math.max(0,right-left)}" height="38" fill="#bad79e29" stroke="#bdd6a4" stroke-width="1"/>`;
      const microscopic=right-left<48;
      this.root.classList.toggle('is-microscopic',microscopic);
      this.parts.old.style.left=left+'px';this.parts.young.style.left=right+'px';
      this.parts.move.style.left=left+'px';this.parts.move.style.width=Math.max(0,right-left)+'px';
      this.parts.move.querySelector('span').hidden=microscopic;
      this.parts.old.setAttribute('aria-valuemin','0');this.parts.old.setAttribute('aria-valuemax',String(t.domain-t.view.young-t.minSpan));this.parts.old.setAttribute('aria-valuenow',String(t.domain-t.view.old));this.parts.old.setAttribute('aria-valuetext',`起点 ${age(t.view.old)}`);
      this.parts.young.setAttribute('aria-valuemin',String(t.domain-t.view.old+t.minSpan));this.parts.young.setAttribute('aria-valuemax',String(t.domain));this.parts.young.setAttribute('aria-valuenow',String(t.domain-t.view.young));this.parts.young.setAttribute('aria-valuetext',`终点 ${age(t.view.young)}`);
      this.parts.move.setAttribute('aria-valuemin','0');this.parts.move.setAttribute('aria-valuemax',String(t.domain-t.span));this.parts.move.setAttribute('aria-valuenow',String(t.domain-t.view.old));this.parts.move.setAttribute('aria-valuetext',`${age(t.view.old)}至${age(t.view.young)}`);
      this.parts.old.title=`拖动起点 · ${age(t.view.old)}`;this.parts.young.title=`拖动终点 · ${age(t.view.young)}`;this.parts.move.title='拖动中间移动整个时间窗口';
      t.el('overview-old').textContent=age(range.old);t.el('overview-young').textContent=age(range.young);
      t.el('overview-mode').textContent=range.localized?'附近总览':'全范围总览';
      t.el('overview-caption').textContent=`所选：${age(t.view.old)} — ${age(t.view.young)}`;
      const context=t.el('overview-context');context.textContent=this.forceGlobal?'自动总览':'查看全范围';context.hidden=!range.localized&&!this.forceGlobal;context.setAttribute('aria-pressed',String(this.forceGlobal));
      const note=t.el('overview-scale-note');note.hidden=!range.localized&&!(this.forceGlobal&&microscopic);note.textContent=range.localized?'已展开附近年代，便于精细拖动；可切换查看全范围。':'当前窗口在全范围中很窄，可切回「自动总览」精细调整。';
    }
  }
  window.TimeNavigator=TimeNavigator;
})();
