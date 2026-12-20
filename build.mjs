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
