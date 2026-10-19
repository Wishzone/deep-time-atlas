const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../dist/time-scale.js');

test('climate duration and event positions use exactly the same linear scale',()=>{
  const view={old:130000,young:0},width=1040;
  const glacial=S.projectInterval({start:115000,end:11700},view,width);
  const holocene=S.projectInterval({start:11700,end:0},view,width);
  assert.equal(glacial.x,S.xFor(115000,view,width));
  assert.ok(Math.abs(glacial.x+glacial.width-S.xFor(11700,view,width))<1e-10);
  assert.ok(Math.abs(glacial.width/holocene.width-103300/11700)<1e-12);
});
test('clipped nested climate intervals stay inside the visible time window',()=>{
  const view={old:30000,young:15000};
  const parent=S.projectInterval({start:115000,end:11700},view,900);
  assert.deepEqual(parent,{x:0,width:900,old:30000,young:15000,clippedOld:true,clippedYoung:true});
  const child=S.projectInterval({start:23000,end:19000},view,900);
  assert.equal(child.x,420);assert.equal(child.width,240);
  assert.equal(child.clippedOld,false);assert.equal(child.clippedYoung,false);
});
test('deep-time views keep subpixel intervals at their true width',()=>{
  const view={old:13.8e9,young:0};
  const p=S.projectInterval({start:12900,end:11700},view,1000);
  assert.ok(p.width>0&&p.width<.001);
  assert.ok(Math.abs(p.width-1200/13.8e9*1000)<1e-10);
});
test('zoom and pan preserve interval alignment through a sequence of scales',()=>{
  let view={old:13.8e9,young:0};
  const range={start:129000,end:116000};
  for(let k=0;k<38;k++){
    view=S.zoomView(view,1.7,1,13.8e9,1000);
    const p=S.projectInterval(range,view,833);
    if(!p)continue;
    assert.ok(Math.abs(p.x-S.xFor(p.old,view,833))<1e-9);
    assert.ok(Math.abs(p.x+p.width-S.xFor(p.young,view,833))<1e-9);
    assert.ok(p.x>=0&&p.x+p.width<=833+1e-9);
  }
});
test('out-of-view, zero-duration and invalid intervals produce no visible bar',()=>{
  const view={old:1000,young:100};
  for(const r of [{start:1100,end:1000},{start:100,end:0},{start:500,end:500},{start:10,end:20},{start:NaN,end:0}])assert.equal(S.projectInterval(r,view,800),null);
});
