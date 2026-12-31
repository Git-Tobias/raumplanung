import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

const run=(exe,...args)=>execFileSync(exe,args,{stdio:'inherit'})
const before=readFileSync('index.html')
run('tsc','-p','tsconfig.json')
run(process.execPath,'build.mjs')
run(process.execPath,'test.cjs')
run('python3','-B','tests/browser.py')
if(!readFileSync('index.html').equals(before)){
 throw Error('index.html wurde neu erzeugt. Differenz prüfen und Prüfung wiederholen.')
}
run('git','diff','--check','HEAD')
