import assert from 'node:assert/strict'
import fs from 'node:fs'
const root='build/watch-square/'
const read=n=>fs.readFileSync(root+n,'utf8')
const m=JSON.parse(read('manifest.json')),key=m.router.entry
const code=read(key+'/index.js'),template=JSON.parse(read(key+'/index.template.json'))
for(const name of ['system.battery','service.health']){
 assert(code.includes('@app-module/'+name))
 assert(m.router.watchfaces[key].features.some(f=>f.name===name))
}
assert(m.permissions.some(p=>p.name==='watch.permission.READ_HEALTH_DATA'))
assert.equal(template.type,'stack')
assert.equal(template.style.width,'390px')
assert.equal(template.style.height,'450px')
assert.equal(template.children.find(n=>n.class==='layer clock-layer').style.paddingTop,'56px')
for(const file of fs.readdirSync('src/'+key+'/assets')){
 const suffix=key+'/assets/'+file
 assert(fs.readFileSync('src/'+suffix).equals(fs.readFileSync(root+suffix)),file)
}
console.log('PASS: runtime imports, permissions, 390x450 compiled layout, all PNG files.')

for(const fn of ['interact','openScenes','closeScenes','pick0','pick1','pick2','pick3','resumeAuto'])assert(JSON.stringify(template).includes('"click":"'+fn+'"'),fn)
assert.equal(m.versionCode,9)
assert(!JSON.stringify(template).includes('数据状态'))

