// Reproducible, offline validation/import of batch 2.
// node scripts/verb-batch-2.cjs          validates source evidence and installed entries
// node scripts/verb-batch-2.cjs --write  validates first, then appends only an entirely absent batch
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const batch = JSON.parse(fs.readFileSync(path.join(root, 'reports/verb-batch-2.json'), 'utf8'));
const evidence = JSON.parse(fs.readFileSync(path.join(root, 'reports/verb-batch-2-evidence.json'), 'utf8'));
const persons = ['εγώ', 'εσύ', 'αυτός/ή/ό', 'εμείς', 'εσείς', 'αυτοί/ές/ά'];
const personTags = [['first-person', 'singular'], ['second-person', 'singular'], ['third-person', 'singular'],
  ['first-person', 'plural'], ['second-person', 'plural'], ['third-person', 'plural']];
const unavailable = form => form === '-' || form === '—';
const normalizeDash = form => unavailable(form) ? '—' : form;
const hasTags = (form, tags) => tags.every(tag => (form.tags || []).includes(tag));
const excluded = ['rare', 'archaic', 'obsolete', 'dated', 'dialectal'];
const standard = form => !(form.tags || []).some(tag => excluded.includes(tag));
const sha = text => crypto.createHash('sha256').update(text).digest('hex');
function variants(form) {
  // Only expand literal optional endings and explicit comma/slash variants.
  // No suffix guessing, accent changes, transliteration or stemming.
  return [form, form.replace(/\([^)]*\)/g, ''), form.replace(/[()]/g, '')]
    .flatMap(value => value.split(/[,;/\n]+/))
    .map(value => value.trim().replace(/^θα /, ''))
    .filter(value => /^[\p{Script=Greek}\p{M}]+$/u.test(value));
}
function greekCell(form, tense, index) {
  if (!hasTags(form, personTags[index])) return false;
  const tags = form.tags || [];
  if (tense === 'dependent') {
    return tags.includes('future') && (form.raw_tags || []).includes('Συνοπτ. Μέλλ.') && !tags.includes('perfect');
  }
  if (tags.includes('future') || tags.includes('subjunctive')) return false;
  return tags.includes({present: 'present', imperfect: 'imperfect', past: 'aorist'}[tense]);
}
function validateRow(row, source) {
  assert(source, row.word + ': no source snapshot');
  assert.match(row.word, /^[\p{Script=Greek}\p{M}]+$/u);
  assert(row.meaning.startsWith('to '), row.word + ': missing concise English meaning');
  const voice = row.voice.toLowerCase();
  assert(['active', 'passive'].includes(voice));
  const en = source.primary.flatMap(record => record.forms || []);
  const el = source.comparison.flatMap(record => record.forms || []);
  for (const tense of ['present', 'dependent', 'imperfect', 'past']) {
    assert.equal(row[tense].length, 6, row.word + ': incomplete ' + tense);
    for (let i = 0; i < 6; i++) {
      const value = row[tense][i];
      assert.match(value, /^[\p{Script=Greek}\p{M}]+$/u);
      assert(en.some(f => f.form === value && standard(f) && f.source === 'conjugation' &&
        hasTags(f, [voice, tense, 'indicative', ...personTags[i]])),
      row.word + ': not attested in English source at ' + tense + '/' + i + ': ' + value);
      assert(el.some(f => f.source === 'conjugation' && greekCell(f, tense, i) && variants(f.form).includes(value)),
        row.word + ': not corroborated in Greek source at ' + tense + '/' + i + ': ' + value);
    }
  }
  assert.equal(row.present[0], row.word, row.word + ': headword does not match paradigm');
  for (const [key, aspect] of [['simpleImperative', 'perfective'], ['contImperative', 'imperfective']]) {
    assert.equal(row[key].length, 2);
    for (const [i, number] of ['singular', 'plural'].entries()) {
      const value = row[key][i];
      assert(en.some(f => normalizeDash(f.form) === value && standard(f) && f.source === 'conjugation' &&
        hasTags(f, [voice, 'imperative', aspect, 'second-person', number])),
      row.word + ': unsourced imperative ' + value);
    }
  }
  assert(en.some(f => normalizeDash(f.form) === row.participle && standard(f) && f.source === 'conjugation' &&
    hasTags(f, [voice, 'participle', 'present'])), row.word + ': unsourced participle');
  for (const alias of row.aliases || []) {
    assert(en.some(f => f.form === alias && hasTags(f, [voice, 'present', 'first-person', 'singular'])) &&
      el.some(f => greekCell(f, 'present', 0) && variants(f.form).includes(alias)),
    row.word + ': unsourced alias ' + alias);
  }
}
const table = forms => Object.fromEntries(persons.map((person, i) => [person, forms[i]]));
const prefix = (forms, particle) => forms.map(form => form === '—' ? form : particle + ' ' + form);
function imperative(forms, stem) {
  return {'εσύ': forms[0], 'αυτός/ή/ό': 'ας ' + stem[2], 'εσείς': forms[1], 'αυτοί/ές/ά': 'ας ' + stem[5]};
}
function build(row) {
  const nonfinite = row.dependent[2];
  const have = ['έχω', 'έχεις', 'έχει', 'έχουμε', 'έχετε', 'έχουν'];
  const had = ['είχα', 'είχες', 'είχε', 'είχαμε', 'είχατε', 'είχαν'];
  const perfect = auxiliaries => auxiliaries.map(aux => aux + ' ' + nonfinite);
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
    _aliases: row.aliases,
    _sources: row.sources,
    _license: 'CC BY-SA 4.0',
    _batch: '2026-09-21-2'
  };
}
function checkBatch(input = batch) {
  assert(input.verbs.length >= 200 && input.verbs.length <= 300);
  assert.equal(new Set(input.verbs.map(row => row.word.normalize('NFC'))).size, input.verbs.length, 'Duplicate headwords');
  for (const row of input.verbs) validateRow(row, evidence.entries[row.word]);
  // Ensure variants cannot silently become extra dictionary entries.
  const heads = new Set(input.verbs.map(row => row.word));
  for (const row of input.verbs) for (const alias of row.aliases) assert(!heads.has(alias), 'Alias duplicated as entry: ' + alias);
  return Object.fromEntries(input.verbs.map(row => [row.word, build(row)]));
}
function run(write) {
  const additions = checkBatch();
  const dbPath = path.join(root, 'verbs-new-database.js');
  const before = fs.readFileSync(dbPath, 'utf8');
  const db = vm.runInNewContext(before + '; verbs');
  const installed = batch.verbs.filter(row => db[row.word]);
  assert(installed.length === 0 || installed.length === batch.verbs.length, 'Partial batch detected; refusing to overwrite');
  const previous = Object.fromEntries(Object.entries(db).filter(([word]) => !additions[word]));
  assert.equal(Object.keys(previous).length, batch.baseline.count, 'Baseline count changed');
  assert.equal(sha(JSON.stringify(previous)), batch.baseline.entriesSha256, 'Pre-existing entries changed');
  const existingAliases = new Set(Object.values(previous).flatMap(v => v._aliases || []));
  for (const row of batch.verbs) assert(!existingAliases.has(row.word), row.word + ' already covered as alias');
  if (installed.length) {
    for (const [word, entry] of Object.entries(additions)) assert.equal(JSON.stringify(db[word]), JSON.stringify(entry), word + ': installed entry differs');
  } else {
    assert(write, 'Batch passes source checks but is not installed; use --write');
    const body = JSON.stringify(additions, null, 2).slice(1, -1).trimEnd();
    let after = before.replace(/\s*\}\s*;\s*$/, ',' + body + '\n};\n');
    after = after.replace('// 636 verbs;', '// ' + (batch.baseline.count + batch.count) + ' verbs;');
    const result = vm.runInNewContext(after + '; verbs');
    assert.equal(Object.keys(result).length, batch.baseline.count + batch.count);
    for (const [word, entry] of Object.entries(db)) assert.equal(JSON.stringify(result[word]), JSON.stringify(entry), word + ': overwritten');
    fs.writeFileSync(dbPath, after);
  }
  console.log('PASS: ' + batch.count + ' entries; ' + batch.count * 24 +
    ' core cells corroborated by grammatical person/tense; sourced imperatives/participles; original ' +
    batch.baseline.count + ' entries unchanged. Total: ' + (batch.baseline.count + batch.count));
}
module.exports = {batch, evidence, validateRow, build, checkBatch, run};
if (require.main === module) run(process.argv.includes('--write'));

