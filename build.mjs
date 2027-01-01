import {readFileSync,writeFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=file=>readFileSync(file,'utf8')
// The strict type check and the bundle share a single ordered source list.
const sources=[...JSON.parse(read('tsconfig.json')).files,
 'models/materials/textures.js','rendering/architecture.js','symbols.js',
 'view.js','canvas.js','wohnung.js','storage/drafts.js',
 'interaction/plan.js','interaction/camera.js','tools.js','ui/controls.js','ui/prices.js','sync.js','ui/court.js']
if(new Set(sources).size!==sources.length)throw Error('Doppelte Quelle')
const compiled=sources.map(name=>name.endsWith('.ts')?stripTypeScriptTypes(read(name),{mode:'transform'}):read(name)).join('\n')
new Function(compiled)
const html=read('planner.html').replace('/* THEME */',()=>read('ui/theme.css')+'\n'+read('ui/prices.css')+'\n'+read('ui/court.css'))
if(!html.includes('/* APP */')||compiled.includes('</script>'))throw Error('Ungültige Vorlage')
writeFileSync('index.html',html.replace('/* APP */',()=>compiled))
