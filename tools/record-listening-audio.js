// Records listening items with ElevenLabs, one voice per speaker: the man,
// the woman and the narrator each get their own voice, so a learner can tell
// who said what, as in the exam. Each item is one request to the
// text-to-dialogue endpoint (eleven_v3), which speaks a list of
// {text, voice_id} turns and returns one mp3.
// The script is listeningSegments(item), the same one the app's browser
// voice speaks, with the inline readings removed.
//
// Needs your key in ELEVENLABS_API_KEY (never commit it). In PowerShell:
//   $env:ELEVENLABS_API_KEY = "<your key>"
// Usage:
//   node tools/record-listening-audio.js                 dry run: what would be recorded, and the characters
//   node tools/record-listening-audio.js --only L5-001   record one item (try this first)
//   node tools/record-listening-audio.js --all           record every item, overwriting the mp3s
//   --female <voice_id>  use another voice for the woman (e.g. if AOI is not on your plan)
// Files go to audio/listening/<id>.mp3. After re-recording, bump
// LISTEN_AUDIO_VERSION in js/listening-ui.js so browsers fetch the new clips.
const fs = require('fs');
const path = require('path');
const { loadApp } = require('../tests/load.js');

const VOICES = {
  M: { id: 'H8ZPDxbrPcks5hEsi2fq', name: 'Koichi (man)' },
  F: { id: 'JWhoY8XW7dzwCGnrU9bj', name: 'AOI (woman)' },
  N: { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice (narrator)' },
};
const MODEL = 'eleven_v3';
const ENDPOINT = 'https://api.elevenlabs.io/v1/text-to-dialogue?output_format=mp3_44100_128';

const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const only = opt('--only');
const all = args.includes('--all');
if (opt('--female')) VOICES.F = { id: opt('--female'), name: 'custom (woman)' };

const app = loadApp();
const items = JSON.parse(app.run(`JSON.stringify(LISTENING_ITEMS.map(it => ({
  id: it.id, segs: listeningSegments(it)
})))`));
const todo = only ? items.filter(it => it.id === only) : items;
if (only && !todo.length) { console.error(`No listening item ${only}`); process.exit(1); }

const chars = todo.reduce((n, it) => n + it.segs.reduce((m, s) => m + s.text.length, 0), 0);
console.log(`Voices: ${Object.entries(VOICES).map(([k, v]) => `${k}=${v.name}`).join(', ')}`);
console.log(`${todo.length} item(s), ${chars} characters, model ${MODEL}`);

if (!only && !all) {
  for (const it of todo) console.log(`  ${it.id}  ${it.segs.map(s => s.who).join('')}`);
  console.log('Dry run. Pass --only <id> to record one item, or --all to record them all.');
  process.exit(0);
}

const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error('Set ELEVENLABS_API_KEY first (see the top of this file).'); process.exit(1); }

const outDir = path.join(__dirname, '..', 'audio', 'listening');

async function record(it) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({
      model_id: MODEL,
      inputs: it.segs.map(s => ({ text: s.text, voice_id: VOICES[s.who].id })),
    }),
  });
  if (!res.ok) throw new Error(`${it.id}: HTTP ${res.status} ${await res.text()}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(outDir, it.id + '.mp3'), buf);
  return buf.length;
}

(async () => {
  for (const it of todo) {
    try {
      const bytes = await record(it);
      console.log(`  ${it.id}  ${(bytes / 1024).toFixed(0)} KB`);
    } catch (err) {
      console.error(String(err.message || err));
      console.error('Stopped. Items already recorded are saved; rerun with --only for the rest.');
      process.exit(1);
    }
  }
  console.log('Done.');
})();
