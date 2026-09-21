// Build only from the reviewed paradigms in reports/verb-batch-1.json.
// Usage: node scripts/build-verb-batch.cjs [--write]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const batch = JSON.parse(fs.readFileSync(path.join(root, 'reports/verb-batch-1.json'), 'utf8'));
const persons = ['εγώ', 'εσύ', 'αυτός/ή/ό', 'εμείς', 'εσείς', 'αυτοί/ές/ά'];
const have = ['έχω', 'έχεις', 'έχει', 'έχουμε', 'έχετε', 'έχουν'];
const had = ['είχα', 'είχες', 'είχε', 'είχαμε', 'είχατε', 'είχαν'];
const table = forms => Object.fromEntries(persons.map((person, i) => [person, forms[i]]));
const prefix = (forms, particle) => forms.map(f => f === '—' ? f : particle + ' ' + f);
function imperative(forms, stem) {
  return {
    'εσύ': forms[0], 'αυτός/ή/ό': prefix([stem[2]], 'ας')[0],
    'εσείς': forms[1], 'αυτοί/ές/ά': prefix([stem[5]], 'ας')[0]
  };
}
function build(row) {
  for (const key of ['present', 'dependent', 'past', 'imperfect']) {
    assert.equal(row[key].length, 6, row.word + ' ' + key);
  }
  const nonfinite = row.dependent[2];
  // Defective verbs must not acquire invented first/second-person perfects.
  const perfect = auxiliaries => auxiliaries.map((a, i) =>
    nonfinite === '—' || row.present[i] === '—' ? '—' : a + ' ' + nonfinite);
  return {
    meaning: row.meaning, voice: row.voice,
    'Ενεστώτας (Present)': table(row.present),
    'Μέλλοντας Στιγμιαίος (Simple Future)': table(prefix(row.dependent, 'θα')),
    'Αόριστος (Simple Past)': table(row.past),
    'Παρατατικός (Continuous Past)': table(row.imperfect),
    'Προστακτική Στιγμιαία (Simple Imperative)': imperative(row.simpleImperative, row.dependent),
    'Προστακτική Εξακολουθητική (Cont. Imperative)': imperative(row.contImperative, row.present),
    'Υποτακτική Ενεστώτα (Present Subjunctive)': table(prefix(row.present, 'να')),
    'Μετοχή Ενεστώτα (Present Participle)': {form: row.participle},
    'Παρακείμενος (Present Perfect)': table(perfect(have)),
    'Μέλλοντας Εξακολουθητικός (Continuous Future)': table(prefix(row.present, 'θα')),
    'Υποτακτική Αορίστου (Past Subjunctive)': table(prefix(row.dependent, 'να')),
    'Απαρέμφατο (Simple Infinitive)': {form: nonfinite},
    'Υπερσυντέλικος (Past Perfect)': table(perfect(had)),
    'Υποτακτική Παρακειμένου (Perfect Subjunctive)': table(prefix(perfect(have), 'να')),
    'Συντελεσμένος Μέλλοντας (Future Perfect)': table(prefix(perfect(have), 'θα')),
    _hasAdditionalTenses: true,
    _aliases: row.aliases || [],
    _note: row.note || '',
    _sources: row.sources,
    _license: 'CC BY-SA 4.0'
  };
}
const additions = Object.fromEntries(batch.verbs.map(row => [row.word, build(row)]));
assert.equal(Object.keys(additions).length, 20);
for (const [word, entry] of Object.entries(additions)) {
  const tenses = Object.entries(entry).filter(([key, value]) => !key.startsWith('_') && typeof value === 'object');
  assert.equal(tenses.length, 15);
  for (const [tense, forms] of tenses) for (const form of Object.values(forms)) {
    assert.match(form, /^(?:[\p{Script=Greek}\p{M} ]+|—)$/u, word + ' ' + tense + ': ' + form);
  }
}
const dbPath = path.join(root, 'verbs-new-database.js');
const before = fs.readFileSync(dbPath, 'utf8');
const existing = vm.runInNewContext(before + '; verbs');
const present = Object.keys(additions).filter(word => existing[word]);
if (process.argv.includes('--write') && present.length === 0) {
  assert.match(before, /\}\s*;\s*$/);
  const body = JSON.stringify(additions, null, 2).slice(1, -1).trimEnd();
  let after = before.replace(/\s*\}\s*;\s*$/, ',' + body + '\n};\n');
  after = after.replace('// 616 verbs with 15 tenses', '// 636 verbs; up to 15 tense/form sections (defective forms marked —)');
  const result = vm.runInNewContext(after + '; verbs');
  for (const word of Object.keys(existing)) assert.equal(JSON.stringify(result[word]), JSON.stringify(existing[word]), 'Existing entry changed: ' + word);
  assert.equal(Object.keys(result).length, Object.keys(existing).length + 20);
  fs.writeFileSync(dbPath, after);
  console.log('Added 20 verbs; all ' + Object.keys(existing).length + ' existing entries preserved.');
} else {
  assert.equal(present.length, 20, 'Run with --write to append the reviewed batch; partial batches are refused.');
  for (const [word, entry] of Object.entries(additions)) assert.equal(JSON.stringify(existing[word]), JSON.stringify(entry), word + ' differs from reviewed batch');
  console.log('Verified all 20 entries against reviewed paradigms; total database entries: ' + Object.keys(existing).length);
}

