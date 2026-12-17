// Shared by the static generator and the browser. Paths are relative to the site root.
function createSite(verbs, transliterate) {
  const count = Object.keys(verbs).length;
  const domain = 'https://www.conjugategreek.com/';
  const sections = {
    search: ['', 'Greek Verb Conjugator – '+count+' Modern Greek Verbs | Conjugate Greek',
      'Search '+count+' Modern Greek verbs in Greek or English. Explore conjugation tables, check irregular forms and practice with free flashcards.'],
    alphabetical: ['verbs/', 'All '+count+' Greek Verbs Α–Ω | Conjugate Greek',
      'Browse '+count+' Greek verbs from Α to Ω with English meanings. Choose a verb to see its conjugation tables.'],
    essential: ['essential-verbs/', '100 Essential Greek Verbs | Conjugate Greek',
      'Learn 100 common Modern Greek verbs with English meanings, conjugations and five themed practice sets.'],
    flashcards: ['flashcards/', 'Greek Verb Flashcards | Conjugate Greek',
      'Practice Modern Greek verbs with free Greek to English flashcards. Choose a deck and review missed words.']
  };
  // These two verbs have the same Latin spelling but different meanings.
  const exceptions = {'γέρνω':'gerno-lean','γερνώ':'gerno-age'};
  function page(section, word) {
    let [path,title,description] = sections[section];
    if (word) {
      const slug = exceptions[word] || transliterate(word.normalize('NFD').replace(/\p{M}/gu,''));
      path = 'verbs/'+slug+'/';
      const meaning = verbs[word].meaning;
      title = word+' ('+meaning+') – Greek Verb Conjugation | Conjugate Greek';
      const examples = [];
      for (const [label,tense] of [['simple past','Αόριστος (Simple Past)'],['simple future','Μέλλοντας Στιγμιαίος (Simple Future)']]) {
        const form=verbs[word][tense]?.['εγώ'];
        if(form && form!=='—' && form.length<32) examples.push(label+' '+form);
      }
      description = 'Conjugate '+word+' ('+meaning+') in Modern Greek. '+
        (examples.length ? 'See the '+examples.join(' and ')+', plus other forms by tense and person.' :
          'Explore the available forms by tense and person with Greek and English labels.');
    }
    return {section,word,path,title,description,url:domain+path};
  }
  function schema({title,description,url,word}){
    return {'@context':'https://schema.org','@type':'LearningResource',name:title,description,url,
      inLanguage:['el','en'],isAccessibleForFree:true,learningResourceType:word?'Conjugation table':'Study tool'};
  }
  return {domain,sections,page,schema};
}
if (typeof module !== 'undefined') module.exports = createSite;
