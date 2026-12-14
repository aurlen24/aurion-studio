/** Сборка статической копии. Запуск из любого каталога через node build.mjs */
import {cp, readFile, writeFile, mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root = fileURLToPath(new URL('.',import.meta.url))
const src = root
const out = join(root, 'preview')
const html = await readFile(join(src, 'app/studio.html'), 'utf8')
const model = await readFile(join(src, 'lib/model.js'), 'utf8')
const tag = '<script src="model.js"></script>'
if(!html.includes(tag) || !model.includes('export {quote,validContact,casesData}'))
  throw new Error('Обновите вставку модели по образцу app/route.ts')
await mkdir(out, {recursive:true})
await cp(join(src,'public'),out, {recursive:true})
const page = html.replace(tag,()=>'<script>'+model.replace('export {quote,validContact,casesData}','')+'</script>')
const telegram = await readFile(join(root,'scripts/telegram.js'),'utf8')
const preview = '<script>'+telegram+'</script>'
await writeFile(join(out,'index.html'),page.replace('</body>',()=>preview+'</body>'))
await writeFile(join(out,'.nojekyll'),'')
console.log('Готово. Откройте preview/index.html в браузере.')
