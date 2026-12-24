// Create a portable, fully offline edition of the same game without a bundler.
const fs = require('node:fs'), path = require('node:path');
const read = (file,encoding='utf8') => fs.readFileSync(path.join(__dirname,file),encoding);
const assets = {};
for (const file of fs.readdirSync(path.join(__dirname,'assets'))) {
  if (!/\.(webp|mp3)$/.test(file)) continue;
  const type = file.endsWith('.webp') ? 'image/webp' : 'audio/mpeg';
  assets[file] = 'data:' + type + ';base64,' + read('assets/'+file,'base64');
}
const page=read('index.html').replace(/<script src="(src\/.+?\.js)"><\/script>/g,
  (_,file)=>'<script>\n'+read(file).replace('/* PORTABLE */ null',()=>JSON.stringify(assets))+'\n</script>');
fs.writeFileSync(process.argv[2] || 'Motor-Defense.html',page);
