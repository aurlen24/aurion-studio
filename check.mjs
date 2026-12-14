import {readFile,readdir,access} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'
import {casesData,quote,validContact} from './lib/model.js'
const root=fileURLToPath(new URL('.',import.meta.url))
const page=await readFile(join(root,'preview','index.html'),'utf8')
const source=await readFile(join(root,'app','studio.html'),'utf8')
const model=await readFile(join(root,'lib','model.js'),'utf8')
const built=source.replace('<script src="model.js"></script>',()=>'<script>'+model.replace('export {quote,validContact,casesData}','')+'</script>')
assert.ok(page.startsWith(built.split('</body>')[0]),'Сначала запустите node build.mjs')
assert.ok(page.includes(await readFile(join(root,'scripts/telegram.js'),'utf8')))
assert.ok(page.includes('https://t.me/aurlen'))
assert.equal(casesData.length,20)
assert.equal((page.match(/src="crew-\d+\.webp"/g)||[]).length,7)
const ref=new Set([...casesData.map(item=>item[1]),'favicon.svg'])
for(const name of await readdir(join(root,'public'))){
 const content=await readFile(join(root,'public',name))
 assert.deepEqual(await readFile(join(root,'preview',name)),content)
 if(name.endsWith('.js'))new Script(content.toString(),{filename:name})
 if(name.endsWith('.css'))for(const item of content.toString().matchAll(/url\(([^)]+)\)/g))ref.add(item[1])
}
for(const item of page.matchAll(/(?:src=|href=|url\()[\x22']?([a-zA-Z0-9._-]+\.(?:webp|jpg|svg|ttf|css|js))/g))ref.add(item[1])
for(const item of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(item[1])
for(const asset of ref)await access(join(root,'preview',asset))
assert.ok(validContact('@sample_name'))
assert.ok(!validContact('123'))
assert.throws(()=>quote({'c-3':2}))
assert.throws(()=>quote({'1-0':-1}))
const total=quote({'c-3':1,'1-0':1,'4-0':1})
assert.deepEqual(total.total,[20000,0,5000])
console.log('Проверено файлов:',ref.size,'Кейсов:',casesData.length,'Портретов:',(page.match(/src="crew-\d+\.webp"/g)||[]).length)
console.log('Пример расчёта. Разово, в месяц, за час (руб.)',total.total)
