const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
let esbuild;
try {
  esbuild = require('esbuild');
} catch {
  esbuild = require('C:/dev/dither-lab/node_modules/esbuild');
}

const file = name => path.join(__dirname, name);
const options = {
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  nodePaths: [file('node_modules'), 'C:/dev/dither-lab/node_modules'],
  legalComments: 'eof',
};

esbuild.buildSync({
  ...options,
  entryPoints: [file('src/gallery.js')],
  outfile: file('app.js'),
  alias: {
    react: 'preact/compat',
    'react-dom': 'preact/compat',
    'react-dom/client': 'preact/compat',
    'react/jsx-runtime': 'preact/jsx-runtime',
  },
});
esbuild.buildSync({
  ...options,
  entryPoints: [file('src/effects.js')],
  outfile: file('effects.js'),
  globalName: 'GalleryEffects',
});

fs.copyFileSync(file('src/style.css'), file('style.css'));
const version = name => crypto.createHash('sha256').update(fs.readFileSync(file(name))).digest('hex').slice(0, 10);
const html = fs.readFileSync(file('src/index.html'), 'utf8')
  .replace(/(style\.css|app\.js|effects\.js)\?v=2/g, (_, name) => name + '?v=' + version(name));
fs.writeFileSync(file('index.html'), html);
fs.mkdirSync(file('dist'), { recursive: true });
for (const name of ['index.html', 'style.css', 'app.js', 'effects.js', 'data.js']) {
  fs.copyFileSync(file(name), file('dist/' + name));
}
for (const directory of ['fonts', 'posters', 'thumbs']) {
  const source = file(directory);
  const destination = file('dist/' + directory);
  fs.cpSync(source, destination, { recursive: true });
  for (const item of fs.readdirSync(destination, { withFileTypes: true })) {
    if (item.isFile() && !fs.existsSync(path.join(source, item.name))) fs.unlinkSync(path.join(destination, item.name));
  }
}
console.log('Built gallery and deferred WebGL effects');
