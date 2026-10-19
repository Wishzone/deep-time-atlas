const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context={window:{}};vm.createContext(context);
const load=file=>vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',file),'utf8'),context,{filename:file});
load('data.js');load('ice-data.js');
const ages=JSON.stringify(context.window.DEEP_TIME_DATA.events.map(e=>[e.id,e.yearsAgo]));
const boundaries=JSON.stringify(context.window.DEEP_TIME_DATA.eons.map(e=>[e.id,e.start,e.end,e.periods.map(p=>[p.name,p.start,p.end])]));
for(const file of ['event-details.js','geology-details.js','climate-data.js'])load(file);
const data=context.window.DEEP_TIME_DATA,climate=context.window.CLIMATE_DATA,ice=context.window.ICE_DATA;

test('every historical event, geological period and climate chapter has onset and evidence notes',()=>{
  const entries=[...data.events,...data.eons,...data.eons.flatMap(e=>e.periods),...climate.intervals,...ice.chapters,...ice.recent];
  assert.equal(entries.length,84);
  for(const item of entries){
    for(const key of ['onset','evidence','detail'])assert.ok(item[key]?.length>15,`${item.id||item.name}: ${key}`);
    assert.match(item.source,/^https:\/\//);
  }
});
test('description enrichment preserves original event dates and geological boundaries',()=>{
  assert.equal(JSON.stringify(data.events.map(e=>[e.id,e.yearsAgo])),ages);
  assert.equal(JSON.stringify(data.eons.map(e=>[e.id,e.start,e.end,e.periods.map(p=>[p.name,p.start,p.end])])),boundaries);
});
test('climate intervals have distinct ids, valid ranges and existing event links',()=>{
  assert.equal(new Set(climate.intervals.map(i=>i.id)).size,climate.intervals.length);
  for(const i of climate.intervals){assert.ok(i.start>i.end&&i.end>=0);assert.ok([0,1,2].includes(i.lane));assert.ok(i.eventIds.every(id=>data.events.some(e=>e.id===id)));}
});
test('life background covers every climate interval with sourced residents and chronological references',()=>{
  load('life-context.js');
  const contexts=context.window.LIFE_CONTEXT;
  assert.equal(Object.keys(contexts).length,climate.intervals.length);
  for(const interval of climate.intervals){
    const entry=contexts[interval.id];
    assert.ok(entry.world&&entry.change&&entry.residents.length>=2,interval.id);
    const urls=new Set(entry.sources.map(s=>s.url));
    for(const resident of entry.residents){assert.ok(resident.name&&resident.description);assert.ok(urls.has(resident.source));}
    for(const [key,direction] of [['beforeId','older'],['afterId','younger']]){
      if(!entry[key])continue;
      const event=data.events.find(e=>e.id===entry[key]);assert.ok(event,`${interval.id}: ${key}`);
      assert.ok(direction==='older'?event.yearsAgo>=interval.start:event.yearsAgo<=interval.end,`${interval.id}: ${key} must be chronological`);
    }
  }
  assert.equal(new Set(data.sources.map(s=>s.url)).size,data.sources.length);
});
