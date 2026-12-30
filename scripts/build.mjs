import fs from 'node:fs';
const files={'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/app.js':['app.js','application/javascript; charset=utf-8'],'/data.js':['data.js','application/javascript; charset=utf-8'],'/logic.js':['logic.js','application/javascript; charset=utf-8'],'/personal.js':['personal.js','application/javascript; charset=utf-8'],'/studio.js':['studio.js','application/javascript; charset=utf-8'],'/detail.js':['detail.js','application/javascript; charset=utf-8']};
const assets=Object.fromEntries(Object.entries(files).map(([url,[f,type]])=>[url,{type,body:fs.readFileSync('app/'+f,'utf8')}]));
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.writeFileSync('dist/server/index.js','const assets = '+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/index.js','utf8'));
if (fs.existsSync('.openai/hosting.json')) fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built worker with '+Object.keys(assets).length+' embedded assets.');
