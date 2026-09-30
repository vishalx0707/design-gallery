const path=require('path');
const fs=require('fs');
let esbuild;
try{esbuild=require('esbuild')}catch{esbuild=require('C:/dev/dither-lab/node_modules/esbuild')}
esbuild.buildSync({entryPoints:[path.join(__dirname,'src/gallery.js')],outfile:path.join(__dirname,'app.js'),bundle:true,format:'iife',target:['es2020'],minify:true,sourcemap:false,nodePaths:[path.join(__dirname,'node_modules'),'C:/dev/dither-lab/node_modules'],legalComments:'eof'});
fs.copyFileSync(path.join(__dirname,'src','style.css'),path.join(__dirname,'style.css'));
const crypto=require('crypto');
const version=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,file))).digest('hex').slice(0,10);
const html=fs.readFileSync(path.join(__dirname,'src','index.html'),'utf8').replace('style.css?v=2',`style.css?v=${version('style.css')}`).replace('app.js?v=2',`app.js?v=${version('app.js')}`);
fs.writeFileSync(path.join(__dirname,'index.html'),html);
const output=path.join(__dirname,'dist');
fs.mkdirSync(output,{recursive:true});
for(const file of ['index.html','style.css','app.js','data.js'])fs.copyFileSync(path.join(__dirname,file),path.join(output,file));
for(const directory of ['fonts','posters','thumbs'])fs.cpSync(path.join(__dirname,directory),path.join(output,directory),{recursive:true});
console.log('Built local gallery: Lenis + GSAP + Three.js');
