import './test.mjs'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const bot=process.env.BLUEOS_BOT||'node_modules/blueos-toolkit/bin/index.js'
const pack=process.argv[2]||process.env.BLUEOS_PACK||(fs.existsSync(bot)?bot:null)
if(!pack||!fs.existsSync(pack))throw Error('未找到 BlueOS 编译器。请给出 blueos-pack/bin/index.js 的完整路径。')
const start=Date.now()
const r=spawnSync(process.execPath,pack===bot?[pack,'build','--copy-preview-image']:[pack,'build','--device-type','watch-square','--force'],{stdio:'inherit'})
if(r.error)throw r.error
if(r.status!==0)process.exit(r.status||1)
const files=fs.existsSync('dist')?fs.readdirSync('dist',{recursive:true}).filter(n=>n.endsWith('.rpk')&&fs.statSync('dist/'+n).size>0&&fs.statSync('dist/'+n).mtimeMs>=start-1000):[]
if(!files.length)throw Error('未生成新的 RPK，请检查编译日志及本地签名配置。')
console.log(files.map(n=>'dist/'+n))

await import('./verify.mjs')
