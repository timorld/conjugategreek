# Verb expansion — batch 1

Added 20 entries on 2026-09-21, bringing the database from 616 to 636. Existing entries were compared before/after and preserved unchanged.

## Data and review

- Reviewed core present, dependent, imperfect, aorist and imperative forms from the Kaikki English Wiktionary extract. Source links are retained per verb in [the reviewed input](verb-batch-1.json), and in the app under Sources and attribution.
- Future, subjunctive and compound perfect forms are assembled from the reviewed forms using the appropriate particles and auxiliaries. This does not constitute an independent expert review of every form or exhaustive variant coverage.
- υποθέτω: used the Greek Wiktionary table because the English extract lacked one.
- συμμετέχω: corrected the extraction/source typo συμμμετείχε; cross-checked past plurals and imperatives against the linked Konstantinos Mantis paradigm.
- αξίζω: retained the imperfective paradigm; unavailable perfective/perfect cells are dashes.
- συμβαίνει: used the Modern Greek third-person headword and paradigm; συμβαίνω remains a search alias. No first/second-person conjugations were invented.
- απολογούμαι and αρνούμαι: removed extraction fragments and rare variants; selected attested -ιόμουν imperfect forms. Added a usage note distinguishing everyday apologies from defending/justifying oneself.
- Added searchable aliases παρακαλάω, απολογιέμαι and αρνιέμαι.
- Missing-form markers and metadata are excluded from conjugated-form search.

## Validation

- JavaScript syntax checks.
- Reviewed-input/database comparison: node scripts/build-verb-batch.cjs.
- Headless Chrome smoke test: node scripts/check-verb-batch-browser.cjs. Requires Playwright (or PLAYWRIGHT_MODULE pointing to its installed module) and the app served on http://127.0.0.1:8765/.
- All 20 entries render their 15 tense/form sections (14 tables because imperatives are combined). Tested available past-form searches, aliases, representative English and accentless searches, additional-tense toggles, unavailable forms, source links and an existing-verb regression check.
- Desktop and mobile screenshots saved alongside this report; no browser JavaScript errors or horizontal overflow in the tested mobile view.

## Attribution

Adapted verb data is CC BY-SA 4.0, attributed to Wiktionary contributors via Kaikki. Entry-specific supplemental references are in verb-batch-1.json. Forms were selected, normalized, corrected as noted, and expanded into the app’s table structure. This license statement concerns this batch; it does not relicense the pre-existing database or application code.

No deployment has been made.
