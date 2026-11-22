/* ============================================================
   TRAVEL PHRASES: round logic (no DOM)
   Items live in travel-data.js. Progress reuses the Leitner boxes in
   PROGRESS.seen under 'travel-<id>' keys.
   ============================================================ */
const TRAVEL_ROUND_SIZE = 10;

function travelQid(id){ return 'travel-' + id; }
function travelItem(id){ return TRAVEL_ITEMS.find(it => it.id === id); }
// Ids matching both filters, in data order.
function travelIdsFor(situations, levels){
  return TRAVEL_ITEMS
    .filter(it => situations.includes(it.sit) && levels.includes(it.level))
    .map(it => it.id);
}
function buildTravelRound(ids, size = TRAVEL_ROUND_SIZE){
  return weightedSample(ids, id => boxWeight(travelQid(id)), size);
}
// Every item stores its answer at choices[a], so the display order is shuffled.
// Display position i shows item.choices[order[i]].
function travelChoiceOrder(item, rand = Math.random){
  return shuffle(item.choices.map((_, i) => i), rand);
}
function recordTravelResult(id, correct){
  recordResult(travelQid(id), correct);
}
