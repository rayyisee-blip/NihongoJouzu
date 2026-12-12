// Lists listening items that have no recorded mp3 yet, with the script to
// record, one block per item:
//   <id>  N<level>  <type>
//     N: <narrator line>
//     M: <man's line> / F: <woman's line>
// Lines have the inline readings removed so a voice doesn't read the brackets.
// Record to audio/listening/<id>.mp3, then set audio:true on the item.
// Until then the app speaks the script with the browser's Japanese voice.
// Usage: node tools/list-listening-audio.js [--level 5|4]
const fs = require('fs');
const path = require('path');
const { loadApp } = require('../tests/load.js');

const args = process.argv.slice(2);
const li = args.indexOf('--level');
const level = li >= 0 ? Number(args[li + 1]) : null;

const app = loadApp();
const items = JSON.parse(app.run(`JSON.stringify(LISTENING_ITEMS.map(it => ({
  id: it.id, level: it.level, type: it.type, audio: !!it.audio, segs: listeningSegments(it)
})))`));
const root = path.join(__dirname, '..');
const missing = items.filter(it => (!level || it.level === level)
  && !(it.audio && fs.existsSync(path.join(root, 'audio', 'listening', it.id + '.mp3'))));
for (const it of missing) {
  console.log(`${it.id}\tN${it.level}\t${it.type}`);
  for (const s of it.segs) console.log(`  ${s.who}: ${s.text}`);
}
console.log(`missing: ${missing.length} of ${items.length} listening items`);
