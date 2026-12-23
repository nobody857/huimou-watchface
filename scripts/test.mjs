import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const logicSource = fs.readFileSync(new URL('../src/watch926041/logic.js', import.meta.url), 'utf8');
const logic = await import('data:text/javascript;base64,' + Buffer.from(logicSource).toString('base64'));
for (const [h, expected] of [[0,'night'],[7,'night'],[8,'morning'],[10,'morning'],[11,'noon'],[16,'noon'],[17,'sunset'],[21,'sunset'],[22,'night'],[23,'night']]) assert.equal(logic.themeForHour(h), expected);
assert.deepEqual(logic.clockState(new Date(2026, 9, 11, 0, 3)), {digits:['0','0','0','3'],date:'10月11日  周日',theme:'night'});
assert.equal(logic.clockState(new Date(2026,11,31,23,59)).digits.join(''), '2359');
assert.equal(logic.clockState(new Date(2027,0,1,0,0)).date,'1月1日  周五');
for (const [input,expected] of [[0,0],[0.864,86],[1,100],[-1,null],[1.01,null],[NaN,null],['0.8',null]]) assert.equal(logic.batteryPercent(input),expected);
const now = Date.now();
assert.equal(logic.heartRateValue({value:72,timeStamp:now},now),'72');
for(const sample of [null,{value:0,timeStamp:now},{value:NaN,timeStamp:now},{value:72},{value:72,timeStamp:now-86400001},{value:72,timeStamp:now+60001}]) assert.equal(logic.heartRateValue(sample,now),'--');
assert.equal(logic.heartRateValue({value:72,timeStamp:now-7200000},now),'72');
assert.equal(logic.heartRateAge({value:72,timeStamp:now-7200000},now),'心率 · 2小时前');
assert.equal(logic.heartRateAge({value:72,timeStamp:now},now),'');
assert.equal(logic.heartAgeKey({value:72,timeStamp:now-7200000},now),'h-2');
assert.equal(logic.heartAgeKey(null,now),'none');
const ux = fs.readFileSync(new URL('../src/watch926041/index.ux',import.meta.url),'utf8');
const script = ux.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/^import .*;$/gm,'').replace('export default','globalThis.component =');
let id=0, subs=0, unsubs=0, recentCallback, subscriptionCallback, batteryCallback;
const timers = new Map();
const context = vm.createContext({ ...logic, Date, Math, isFinite, console,
  setInterval(fn,delay){timers.set(++id,{fn,delay,type:'interval'});return id;},
  setTimeout(fn,delay){const timerId=++id;timers.set(timerId,{fn(){timers.delete(timerId);fn()},delay,type:'timeout'});return timerId;},
  clearInterval(n){timers.delete(n);},clearTimeout(n){timers.delete(n);},
  battery:{getStatus(args){batteryCallback=args.success;}},
  health:{DATA_TYPES:{HEART_RATE:0},getRecentSamples(args){recentCallback=args.success;},subscribeSample(args){subs++;subscriptionCallback=args.callback;},unsubscribeSample(){unsubs++;}}
});
vm.runInContext(script,context);
const c = context.component;
const face = Object.assign({},c.data(),c);
face.onInit(); face.onReady(); face.onShow();
assert.equal(subs,1,'no duplicate health subscription');
assert.equal(timers.size,4,'clock, refresh, continuous motion and read timeout');
batteryCallback({level:0.86});assert.equal(face.batteryText,'86%');
subscriptionCallback({value:81,timeStamp:now});assert.equal(face.heartText,'81');
recentCallback([{dataType:0,data:{value:65,timeStamp:now-10000}}]);assert.equal(face.heartText,'81','older query must not overwrite live sample');
const readTimeout=face.readTimeout;timers.get(readTimeout).fn();timers.delete(readTimeout);
const motionHandle=face.motionTimer;
for(let i=0;i<180;i++)timers.get(motionHandle).fn();
assert.equal(face.motionTimer,motionHandle,'animation remains active beyond 12 seconds');
face.resetPose();assert.equal(timers.size,3,'continuous motion timer remains active');
for(let i=0;i<16;i++){
 timers.get(motionHandle).fn()
 assert(face.decoTop>=125 && face.decoTop+212<=355 && face.alpha<=1)
}
face.openScenes();assert(face.picker);face.closeScenes();assert(!face.picker)
for(const [i,name] of ['morning','noon','sunset','night'].entries()){
 face.openScenes();face['pick'+i]();assert(!face.picker);assert(face.background.endsWith('/'+name+'.png'))
}
face.resumeAuto();assert.equal(face.chosen,'')
const savedBattery=face.batteryText;
face.receiveBattery({level:0},'test');assert.equal(face.batteryText,'0%');
face.receiveBattery({level:1},'test');assert.equal(face.batteryText,'100%');
face.receiveBattery({level:0.86},'test');
const oldCallback=subscriptionCallback, oldBattery=batteryCallback;
face.onHide();assert.equal(timers.size,0);assert.equal(unsubs,1);
const hiddenFrame=face.motionFrame, hiddenCharacter=face.decoTop;face.animateDecor();assert.equal(face.motionFrame,hiddenFrame,'hidden face must not animate');assert.equal(face.decoTop,hiddenCharacter,'hidden character must remain still');
oldCallback({value:99,timeStamp:now+1000});assert.equal(face.heartText,'81');
face.onShow();assert.equal(subs,2);assert.notEqual(face.motionTimer,-1,'visible face restarts animation');oldBattery({level:0.1});assert.equal(face.batteryText,'86%','old run callback ignored');
face.onDestroy();face.onHide();assert.equal(timers.size,0);assert.equal(unsubs,2);
const fresh=()=>Object.assign({},c.data(),c);
// Missing native features must remain inspectable instead of throwing on load.
context.battery={};context.health={};const missing=fresh();missing.onReady();
assert.match(missing.batteryState,/接口不可用/);assert.match(missing.heartState,/接口不可用/);missing.onHide();
// A synchronous read works without any asynchronous callback support.
context.battery={getStatusSync(){return {level:.43}}};const sync=fresh();sync.onReady();
assert.equal(sync.batteryText,'43%');assert.equal(sync.batteryPending,false);sync.onHide();
// Failure of the sync API falls back to async; subscription failure cannot erase the query.
context.battery={getStatusSync(){throw Error('unsupported')},getStatus(a){a.success({level:.5})}};
context.health={getRecentSamples(a){a.success([{dataType:0,data:{value:76,timeStamp:now}}])},subscribeSample(){throw Error('unsupported')}};
const fallback=fresh();fallback.onReady();assert.equal(fallback.batteryText,'50%');assert.equal(fallback.heartText,'76');
assert.equal(fallback.subscribed,false);fallback.onHide();
// Permission denial and no response are distinct, visible states.
context.battery={getStatus(){}};context.health={getRecentSamples(a){a.fail('denied',400)}};
const denied=fresh();denied.onReady();assert.match(denied.heartState,/400/);assert.equal(denied.heartText,'--');
timers.get(denied.readTimeout).fn();assert.match(denied.batteryState,/超时/);denied.onHide();
// A slow battery reply from an earlier poll cannot replace the newest value.
const responses=[];context.battery={getStatus(a){responses.push(a)}};context.health={};
const race=fresh();race.onReady();race.refreshData();responses[1].success({level:.62});responses[0].success({level:.1});
assert.equal(race.batteryText,'62%');race.onHide();
assert.equal(timers.size,0,'all native timer handles released');
console.log('PASS: time/themes, measured-heart age labels, unavailable APIs, sync/async battery, denied permissions, timeout, polling/subscription independence, lifecycle cleanup and callback races.');
const manifest=JSON.parse(fs.readFileSync(new URL('../src/manifest.json',import.meta.url)))
const entry=manifest.router.entry
assert.equal(manifest.config.designWidth,390)
assert.equal(entry,'watch926041')
const assets=new URL('../src/'+entry+'/assets/',import.meta.url)
function check(name,w,h){
 const bytes=fs.readFileSync(new URL(name,assets))
 assert.equal(bytes.toString('ascii',1,4),'PNG')
 assert.equal(bytes.readUInt32BE(16),w,name)
 assert.equal(bytes.readUInt32BE(20),h,name)
}
check('preview.png',390,450)
for(let i=0;i<10;i++)check('digit-'+i+'.png',66,95)
for(const name of ['morning','noon','sunset','night']){
 check('pick-'+name+'.png',166,108);check(name+'.png',390,450);check('deco-'+name+'.png',390,212);check('colon-'+name+'.png',30,95);check('tag-'+name+'.png',390,36)
}
const instance=fresh()
for(let m=0;m<1440;m++){
 const dt=new Date(2026,11,23,0,m)
 context.Date=class extends Date{constructor(...args){super(...(args.length?args:[dt.getTime()]))}}
 instance.refreshClock()
 const theme=m<480||m>=1320?'night':m<660?'morning':m<1020?'noon':'sunset'
 assert.equal(instance.background,'/'+entry+'/assets/'+theme+'.png')
 assert.equal(instance.deco,'/'+entry+'/assets/deco-'+theme+'.png')
 assert.equal(instance.colon,'/'+entry+'/assets/colon-'+theme+'.png')
 assert.equal(instance.dateText,'12月23日');assert.equal(instance.weekday,'周三');assert(instance.tag.endsWith('tag-'+theme+'.png'))
 const digits=[instance.hourTens,instance.hourOnes,instance.minuteTens,instance.minuteOnes].map(s=>s.match(/digit-(\d)/)[1]).join('')
 assert.equal(digits,dt.toTimeString().slice(0,5).replace(':',''))
}
context.Date=Date
context.health={getRecentSamples(a){a.success([now-3600000,now-7200000].map((timeStamp,i)=>({dataType:0,data:{timeStamp,value:74+i}})))}}
instance.onShow();assert.equal(instance.heartText,'74');assert.equal(instance.ageLabel,'1时前');instance.onDestroy()
assert.equal(timers.size,0)
console.log('PASS: 1440 minute states, 67 PNG dimensions, newest sample, age, destroy.')

function setTime(h,m){
 const dt=new Date(2026,11,23,h,m)
 context.Date=class extends Date{constructor(...args){super(...(args.length?args:[dt.getTime()]))}}
}
for(const end of [8,11,17,22]){
 setTime(end-1,58);instance.openScenes();instance.pick3()
 setTime(end-1,59);instance.refreshClock();assert.equal(instance.chosen,'night')
 setTime(end,0);instance.refreshClock();assert.equal(instance.chosen,'')
}
context.Date=Date
console.log('PASS: all four scene choices, return, automatic mode, four automatic reset boundaries.')

check('act-idle.png',240,156)
for (const [i,n] of ['morning','noon','sunset','night'].entries()){
 for(let k=0;k<5;k++)check('act-'+n+'-'+k+'.png',240,156)
 const v=fresh();v.onShow();v['pick'+i]()
 v.interact();const stale=timers.get(v.actionTimer)
 v.interact();const t=v.actionTimer;stale.fn();assert.equal(t,v.actionTimer)
 let count=0
 while(v.actionTimer!==-1){
  assert(v.expression.includes('act-'+n+'-'));assert(++count<=16)
  timers.get(v.actionTimer).fn()
 }
 assert(count>=6);assert(v.expression.endsWith('idle.png'))
 for(let m=0;m<32;m++){v.animateDecor();if(i!==3){assert.equal(v.actionTimer,-1);assert(v.expression.endsWith('idle.png'))}}
 if(i===3)assert.notEqual(v.actionTimer,-1)
 v.openScenes();assert.equal(v.actionTimer,-1);v.interact();assert.equal(v.actionTimer,-1)
 v.closeScenes();v.interact();v.onHide();assert.equal(timers.size,0)
 assert(v.expression.endsWith('idle.png'))
}
console.log('PASS: tap, animation playback, no idle eye movement, interrupted timers, menu, hide.')

for(const n of ['power-empty','pulse-empty','pulse'])check(n+'.png',76,30)
for(let k=0;k<=10;k++)check('power-'+k+'.png',76,30)
const gauge=fresh()
assert(gauge.batteryIcon.endsWith('power-empty.png'))
for(let n=0;n<=100;n++){
 gauge.receiveBattery({level:n/100},'test')
 assert(gauge.batteryIcon.endsWith('power-'+Math.ceil(n/10)+'.png'))
 assert.equal(gauge.batteryText,n+'%')
}
assert(gauge.heartIcon.endsWith('pulse-empty.png'))
gauge.receiveSample({value:75,timeStamp:Date.now()})
assert(gauge.heartIcon.endsWith('pulse.png'))
assert(denied.heartIcon.endsWith('pulse-empty.png'))
assert(denied.batteryIcon.endsWith('power-empty.png'))
console.log('PASS: 101 battery levels, missing values and heart icon states.')


check('charge.png',132,60)
const v=fresh();v.active=true;v.refreshClock()
for(const level of [1,.1,.09,0,.10,.82]){
 v.receiveBattery({level},'test')
 for(let j=0;j<4;j++){
  v.openScenes();v['pick'+j]()
  for(let k=0;k<20;k++){v.interact();v.animateDecor();assert.equal(v.lowPower,level<.1)}
 }
}
v.onHide();assert(!v.lowPower);assert.equal(timers.size,0)
assert(!ux.includes('Math.random'))
console.log('PASS: 480 taps, all scenes, battery warning only.')
