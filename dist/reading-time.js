(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DeepTimeReading=api;})(typeof window==='object'?window:globalThis,()=>{
  'use strict';
  function delay(event,mode='auto'){
    if(['15','30','60'].includes(mode))return Number(mode)*1000;
    const content=event?[event.title,event.summary,event.detail,event.onset].filter(Boolean).join(''):'';
    // Leave time for the chart as well as the always-visible text; evidence opens pause playback.
    const seconds=Math.ceil((content.replace(/\s/g,'').length/5+8)/5)*5;
    return Math.max(20,Math.min(90,seconds))*1000;
  }
  return Object.freeze({delay});
});
