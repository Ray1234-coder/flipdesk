import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {projectRoot,configPath,stateRoot} from '../app/paths.mjs';
import {analyze,defaults} from '../app/engine.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
assert.equal(projectRoot,root);assert.equal(configPath,path.join(root,'config','monitor.toml'));assert.equal(stateRoot,path.join(root,'state'));
const html=fs.readFileSync(path.join(root,'app','index.html'),'utf8');
for(const name of ['deals','live','capture','settings'])assert.ok(html.includes(`data-tab="${name}"`));
for(const id of ['contactPanel','outreachToggle','purposeFilter','samples','minScore','transactions','importFile'])assert.ok(!html.includes(`id="${id}"`),id);
assert.ok(html.includes('data-setting="notifications"'));
assert.equal(Object.hasOwn(analyze({title:'Xbox Series X',price:200},defaults),'score'),false);
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.name==='.git'||e.name==='data'||e.name==='state'||e.name==='__pycache__'?[]:e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
for(const file of walk(root)){
 if(!/\.(js|mjs|cjs|py|toml|ps1|cmd|html|css)$/.test(file))continue;
 const content=fs.readFileSync(file,'utf8');
 assert.ok(!/[A-Za-z]:[\\/]{1,2}Users[\\/]{1,2}/.test(content),'Machine-specific path in '+path.relative(root,file));
}
assert.ok(fs.readFileSync(path.join(root,'.gitignore'),'utf8').includes('app/data/'));
assert.ok(fs.readFileSync(path.join(root,'LICENSE'),'utf8').includes('AFFERO'));
console.log('PASS: portable paths, simplified features, no machine paths, private-data exclusions and license.');
