import {readFileSync,writeFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=file=>readFileSync(file,'utf8')
const compiled=['room.ts','plan.ts','wohnung.ts','models.ts','symbols.js','view.js','canvas.js','wohnung.js','tools.js','sync.js'].map(name=>name.endsWith('.ts')?stripTypeScriptTypes(read(name),{mode:'transform'}):read(name)).join('\n')
new Function(compiled)
const html=read('planner.html')
if(!html.includes('/* APP */')||compiled.includes('</script>'))throw Error('Ungültige Vorlage')
writeFileSync('index.html',html.replace('/* APP */',()=>compiled))
