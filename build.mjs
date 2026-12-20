import {existsSync} from 'node:fs'
const entry=existsSync('index.html')?'index.html':'Homegym.html'
import {readFileSync,writeFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const read=file=>readFileSync(file,'utf8')
let html=read(entry)
for(const [id,source] of [['MODEL',stripTypeScriptTypes(read('room.ts'),{mode:'transform'})],['VIEW',read('view.js')]]){
 const start='// START '+id,end='// END '+id
 if(!html.includes(start)||!html.includes(end))throw Error(id)
 html=html.slice(0,html.indexOf(start))+start+'\n'+source+'\n'+html.slice(html.indexOf(end))
}
new Function(html.split('<script>')[1].split('</script>')[0])
writeFileSync(entry,html)
const flat=read('wohnung.html')
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const sources=[
 between('function bounds(', 'function hit('),
 stripTypeScriptTypes(read('wohnung.ts'),{mode:'transform'}),
 read('view.js'),between('function pt(', 'let gpu='),between('function render(){let w=c.width','function draw(){'),
 read('wohnung.js')
].join('\n')
new Function(sources)
writeFileSync('wohnung.html',flat.slice(0,flat.indexOf('// START FLAT'))+'// START FLAT\n'+sources+'\n'+flat.slice(flat.indexOf('// END FLAT')))
