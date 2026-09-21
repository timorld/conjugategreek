const test = require('node:test');
const assert = require('node:assert/strict');
const {batch, evidence, checkBatch, validateRow, build} = require('./verb-batch-2.cjs');

test('every imported core cell is attested in both grammatical paradigms', () => {
  const entries = checkBatch();
  assert.equal(Object.keys(entries).length, 203);
});
test('invented forms, wrong persons and misplaced accents are rejected', () => {
  const original = batch.verbs.find(row => row.word === 'ξαφνιάζομαι');
  for (const edit of [
    row => { row.dependent[0] = 'ξαφνιαζήσω'; },
    row => { [row.present[0], row.present[1]] = [row.present[1], row.present[0]]; },
    row => { row.past[0] = 'ξαφνιαστηκα'; },
    row => { row.simpleImperative[0] = 'ξαφνιάζου'; },
    row => { row.participle = 'ξαφνιαζόντας'; }
  ]) {
    const row = structuredClone(original); edit(row);
    assert.throws(() => validateRow(row, evidence.entries[row.word]));
  }
});
test('removing source evidence fails validation instead of accepting a guessed form', () => {
  const row = batch.verbs[0];
  const source = structuredClone(evidence.entries[row.word]);
  for (const record of source.comparison) record.forms = [];
  assert.throws(() => validateRow(row, source), /not corroborated/);
});
test('active and passive meanings/stems remain distinct', () => {
  const surprise = build(batch.verbs.find(row => row.word === 'ξαφνιάζομαι'));
  assert.equal(surprise.meaning, 'to be surprised, to be startled');
  assert.equal(surprise['Αόριστος (Simple Past)']['εγώ'], 'ξαφνιάστηκα');
  assert.equal(surprise['Μέλλοντας Στιγμιαίος (Simple Future)']['εγώ'], 'θα ξαφνιαστώ');
  assert.equal(surprise['Παρακείμενος (Present Perfect)']['εγώ'], 'έχω ξαφνιαστεί');
  assert.equal(surprise['Υποτακτική Παρακειμένου (Perfect Subjunctive)']['εσείς'], 'να έχετε ξαφνιαστεί');
  assert.equal(surprise['Υπερσυντέλικος (Past Perfect)']['εμείς'], 'είχαμε ξαφνιαστεί');
});
test('known source disagreements never enter this batch', () => {
  const held = require('../reports/verb-batch-2-deferred.json');
  for (const conflict of held.imperativeConflicts) {
    assert(!batch.verbs.some(row => row.word === conflict.word), conflict.word);
  }
});
test('every entry has attribution and complete regular person tables', () => {
  for (const row of batch.verbs) {
    const entry = build(row);
    assert(row.sources.some(s => s.url.startsWith('https://en.wiktionary.org/')));
    assert(row.sources.some(s => s.url.startsWith('https://el.wiktionary.org/')));
    assert.equal(entry._license, 'CC BY-SA 4.0');
    const sections = Object.entries(entry).filter(([key,value]) => !key.startsWith('_') && typeof value === 'object');
    assert.equal(sections.length, 15);
    for (const [key,forms] of sections) {
      for (const value of Object.values(forms)) {
        assert.match(value, /^(?:[\p{Script=Greek}\p{M} ]+|—)$/u, row.word + ' ' + key);
        assert(!/\bundefined\b/.test(value));
      }
    }
  }
});

