// Lists the travel listening items (meaning/reply items with an `audio` path)
// whose mp3 file does not exist yet, one per line:
//   <id>\t<level>\t<jp with the inline readings removed>
// The text is exactly what to send to the speech tool, so the voice doesn't
// read the brackets. The last line is a count: "missing: N of M listening items".
// Usage: node tools/list-travel-audio.js [--ids id1,id2,...]
//   --ids limits the output (and the missing count) to those ids, e.g. a pilot batch.
const fs = require('fs');
const path = require('path');
const { loadApp } = require('../tests/load.js');

const args = process.argv.slice(2);
const idsIdx = args.indexOf('--ids');
const only = idsIdx >= 0 && args[idsIdx + 1]
  ? new Set(args[idsIdx + 1].split(',').map(s => s.trim()).filter(Boolean))
  : null;

const app = loadApp();
const items = JSON.parse(app.run(`JSON.stringify(TRAVEL_ITEMS.filter(it => it.audio).map(it => ({
  id: it.id, level: it.level, audio: it.audio, text: stripReadings(it.jp)
})))`));

const root = path.join(__dirname, '..');
const missing = items.filter(it =>
  !fs.existsSync(path.join(root, it.audio)) && (!only || only.has(it.id)));

for (const it of missing) console.log([it.id, it.level, it.text].join('\t'));
console.log(`missing: ${missing.length} of ${items.length} listening items`);
