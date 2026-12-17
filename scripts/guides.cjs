// The quoted Greek forms below are checked against the verb data at build time.
// Explanations, example sentences and exercises are written for these guides.
const assert = require('node:assert/strict');
const sources = {
  grammar: ['Greek school grammar · Verbs, chapter 6', 'https://ebooks.edu.gr/ebooks/v/html/8547/2334/Grammatiki-Neas-Ellinikis-Glossas_A-B-G-Gymnasiou_html-apli/index_C_06.html'],
  tables: ['School spelling dictionary · Conjugation tables', 'https://ebooks.edu.gr/ebooks/v/html/8547/2354/Orthografiko-Lexiko_D-E-ST-Dimotikou_html-apli/indexd_04.html'],
  tense: ['Centre for the Greek Language · Verb tense and γράφω', 'https://www.greek-language.gr/digitalResources/modern_greek/tools/lexica/glossology_edu/iframe.html?heading=2&amp;id=180'],
  aspect: ['Centre for the Greek Language · Aspect', 'https://www.greek-language.gr/greekLang/modern_greek/tools/lexica/glossology/show.html?id=124'],
  past: ['Modern Greek language textbook · Narrating past events, PDF pp. 102–103', 'https://ebooks.edu.gr/ebooks/d/8547/1702/26-0009_Glossa-A-Gymnasiou_Vivlio-Mathiti_28pt_Tomos-3_p68-98.pdf#page=102'],
  irregular: ['Greek school grammar · Irregular verbs', 'https://ebooks.edu.gr/ebooks/v/html/8547/2334/Grammatiki-Neas-Ellinikis-Glossas_A-B-G-Gymnasiou_html-apli/index_G_01.htm'],
  primary: ['Primary school grammar · Irregular verb table', 'https://ebooks.edu.gr/ebooks/v/html/8547/2009/Grammatiki_D-EDimotikou_html-apli/index_F1.html'],
  future: ['Filoglossa · Present, past and future forms', 'https://filoglossagr.wordpress.com/wp-content/uploads/2017/01/aoristos_irregulars.pdf']
};
const people = ['εγώ','εσύ','αυτός/ή/ό','εμείς','εσείς','αυτοί/ές/ά'];
const greek = s=>'<span lang="el">'+s+'</span>';
const example = (el,en)=>'<p class="example">'+greek(el)+'<small>'+en+'</small></p>';
function table(labels,rows){
  return '<table><thead><tr>'+labels.map(x=>'<th scope="col">'+x+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(([head,...cells])=>'<tr><th scope="row">'+head+'</th>'+
    cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
module.exports = function guides(verbs,href){
  function checked(word,tense,value,i=0){
    const key=Object.keys(verbs[word]).find(k=>k.endsWith('('+tense+')'));
    assert.equal(verbs[word][key][people[i]],value,word+' '+tense+' '+people[i]);
    return greek(value);
  }
  const link=w=>'<a lang="el" href="../../'+href(w)+'">'+w+'</a>';
  const present=(word,forms)=>forms.split(' ').map((form,i)=>checked(word,'Present',form,i));
  const be=present('είμαι','είμαι είσαι είναι είμαστε είστε είναι');
  const have=present('έχω','έχω έχεις έχει έχουμε έχετε έχουν');
  const endings=['ω','εις','ει','ουμε','ετε','ουν'];
  const past=checked('γράφω','Simple Past','έγραψα');
  const ongoing=checked('γράφω','Continuous Past','έγραφα');
  const irregular=[
    ['βλέπω','see','είδα','θα δω'],['λέω','say','είπα','θα πω'],
    ['τρώω','eat','έφαγα','θα φάω'],['πίνω','drink','ήπια','θα πιω']
  ];
  for (const [word] of irregular) checked(word,'Present',word);
  const tenses=[
    ['Present','γράφω','I write'],
    ['Continuous Past','έγραφα','I was writing'],
    ['Simple Past','έγραψα','I wrote'],
    ['Continuous Future','θα γράφω','I will be writing'],
    ['Simple Future','θα γράψω','I will write'],
    ['Present Perfect','έχω γράψει','I have written'],
    ['Past Perfect','είχα γράψει','I had written'],
    ['Future Perfect','θα έχω γράψει','I will have written']
  ];
  return [
    {slug:'greek-verbs-for-beginners',label:'Getting started',sample:'είμαι · έχω',
      title:'Your first two Greek verbs',description:'Use είμαι and έχω to say where you are and what you have. Try six present forms of each verb in short sentences.',
      intro:'You want to tell a friend two things. You’re at home and you have time. In Greek, you can say both in four words.',
      body:`
        ${example('Είμαι σπίτι. Έχω χρόνο.','I’m home. I have time.')}
        <h2>Which verb do you need?</h2>
        <p>Use ${link('είμαι')} for “I am” and ${link('έχω')} for “I have.” The form changes with the subject. In the example above, both verbs already tell us that the subject is “I.”</p>
        ${table(['Person','To be','To have'],['I','You (one)','He / she / it','We','You (plural)','They'].map((p,i)=>[p,be[i],have[i]]))}
        <h2>Listen for the subject</h2>
        <p>For “we,” change both verbs. The words for home and time stay the same.</p>
        ${example('Είμαστε σπίτι. Έχουμε χρόνο.','We’re home. We have time.')}
        <p>Notice that ${greek('είναι')} occurs twice. A name or the rest of the conversation can tell you whether it means “is” or “are.”</p>
        ${example('Η Μαρία είναι εδώ.','Maria is here.')}
        ${example('Η Μαρία και ο Νίκος είναι εδώ.','Maria and Nikos are here.')}
        <p>You may also see ${greek('είσαστε')} in place of ${greek('είστε')}. Both forms are accepted.</p>`,
      question:'Ask one friend “Do you have time?” Then ask a group.',answer:'Έχεις χρόνο; → Έχετε χρόνο;',
      why:'Change the verb from the second-person singular to the second-person plural.',
      refs:['grammar','tables']},
    {slug:'greek-verb-endings',label:'Present tense',sample:'γράφω · γράφεις',
      title:'How Greek verb endings work',description:'Learn a common Modern Greek present tense pattern with γράφω and λύνω. See which endings mark the person and number.',
      intro:'A friend texts you one word, γράφουμε. The ending -ουμε tells you who is writing.',
      body:`
        <h2>Find the part that changes</h2>
        <p>In the present active forms of ${link('γράφω')} (write), the stem ${greek('γράφ-')} stays the same. Add ${greek('-ουμε')} and the result means “we write” or “we’re writing.” Compare ${link('λύνω')} (solve) in the last column.</p>
        ${table(['Person','Ending','Write','Solve'],endings.map((end,i)=>[greek(people[i]),greek('-'+end),checked('γράφω','Present','γράφ'+end,i),checked('λύνω','Present','λύν'+end,i)]))}
        <h2>One letter makes a difference</h2>
        ${example('Γράφεις ένα μήνυμα.','You’re writing a message.')}
        ${example('Γράφει ένα μήνυμα.','He or she is writing a message.')}
        <p>The final ${greek('ς')} distinguishes the second person from the third here. In the plural, compare ${greek('γράφετε')} (you write) with ${greek('γράφουν')} (they write).</p>
        <h2>Where this pattern stops</h2>
        <p>These are first-conjugation endings. A verb with a stressed final ${greek('-ώ')}, such as ${link('αγαπώ')}, follows a different pattern. Check the present table before applying these endings to a new verb.</p>`,
      question:'Change “I solve the problem” to “we solve the problem.” Start with Λύνω το πρόβλημα.',
      answer:'Λύνουμε το πρόβλημα.',why:'Keep λύν- and replace -ω with -ουμε.',refs:['grammar','tense']},
    {slug:'aorist-vs-imperfect',label:'Past tense',sample:'έγραψα · έγραφα',
      title:'Aorist or imperfect?',description:'Compare έγραψα and έγραφα in everyday Modern Greek. Choose the aorist or imperfect for a past event, an ongoing action or a habit.',
      intro:'Both forms can describe yesterday. The difference is what you want the listener to picture.',
      body:`
        <h2>Tell someone what happened</h2>
        ${example('Χθες έγραψα ένα γράμμα.','Yesterday I wrote a letter.')}
        <p>With ${past}, you present the writing as a whole event. This is the aorist (${greek('αόριστος')}), labelled <b>Simple Past</b> in the app. Writing the letter could have taken hours.</p>
        <h2>Describe what was going on</h2>
        ${example('Χθες στις οκτώ έγραφα ένα γράμμα.','Yesterday at eight I was writing a letter.')}
        <p>With ${ongoing}, we see the writing in progress at eight. The sentence leaves open whether you finished later. This is the imperfect (${greek('παρατατικός')}), labelled <b>Continuous Past</b>.</p>
        <h2>Describe a habit</h2>
        ${example('Κάθε Κυριακή έγραφα ένα γράμμα.','Every Sunday I used to write a letter.')}
        <p>The imperfect can also describe a routine. Compare that with ${greek('Έγραψα τρία γράμματα χθες')} (I wrote three letters yesterday). The aorist can cover several actions when the speaker presents them as one whole.</p>
        <p>Open ${link('γράφω')} and compare the two past forms. Both forms end in ${greek('-α')}. The change from ${greek('φ')} to ${greek('ψ')} is the clue here.</p>`,
      question:'You want to explain what you were doing when the phone rang. Which fits better, έγραφα or έγραψα?',
      answer:'Έγραφα όταν χτύπησε το τηλέφωνο.',why:'“I was writing when the phone rang.” The writing provides the background for the ring.',refs:['past','aspect','tense']},
    {slug:'irregular-greek-verbs',label:'Irregular verbs',sample:'βλέπω · είδα',
      title:'Four irregular Greek verbs',description:'Learn the present, simple past and simple future of βλέπω, λέω, τρώω and πίνω with short examples and a practice question.',
      intro:'If you know βλέπω, you might still miss είδα in a story. They belong to the same verb. Learn each row as a set of three forms.',
      body:`
        <h2>Today, yesterday, tomorrow</h2>
        <p>Each row stays in the first person singular (“I”). Select the present form to open the full conjugation.</p>
        ${table(['Present','Simple past','Simple future'],irregular.map(([w,en,p,f])=>[link(w)+'<small>I '+en+'</small>',checked(w,'Simple Past',p),checked(w,'Simple Future',f)]))}
        <h2>Keep the object, change the time</h2>
        ${example('Βλέπω τη Μαρία.','I see Maria.')}
        ${example('Χθες είδα τη Μαρία.','Yesterday I saw Maria.')}
        ${example('Αύριο θα δω τη Μαρία.','Tomorrow I’ll see Maria.')}
        <p>Notice how little of ${greek('βλέπω')} you can hear in ${greek('είδα')} and ${greek('θα δω')}. Memorising the whole phrase helps you recognise the verb even when its stem changes.</p>
        <h2>Try a pair at the table</h2>
        ${example('Έφαγα ψωμί και ήπια νερό.','I ate bread and drank water.')}
        ${example('Θα φάω ψωμί και θα πιω νερό.','I’ll eat bread and drink water.')}
        <p>Cover the last column. Say the sentence about tomorrow using only the past forms as prompts, then check both verbs.</p>`,
      question:'You said “Είπα την αλήθεια” (I told the truth). How would you say “I’ll tell the truth”?',
      answer:'Θα πω την αλήθεια.',why:'The simple future of λέω uses θα πω. The object stays the same.',refs:['irregular','primary','future']},
    {slug:'modern-greek-verb-tenses',label:'Tense guide',sample:'γράφω · θα γράψω',
      title:'Eight Greek tenses with one verb',description:'Compare eight Modern Greek indicative tenses of γράφω. Learn when to use θα γράψω, θα γράφω and θα έχω γράψει.',
      intro:'Start with one verb and keep the speaker the same. The changes you see below tell you about time and how the speaker views the writing.',
      body:`
        <h2>Read across the table</h2>
        <p>These are eight indicative forms of ${link('γράφω')}. Each English phrase gives one possible reading. Context can change the best translation.</p>
        ${table(['Tense','Greek','Example'],tenses.map(([name,el,en])=>[name,checked('γράφω',name,el),en]))}
        <h2>Three ways to talk about tomorrow</h2>
        ${example('Αύριο θα γράψω ένα μήνυμα.','Tomorrow I’ll write a message.')}
        <p>The simple future presents the task as a whole.</p>
        ${example('Αύριο στις δέκα θα γράφω.','Tomorrow at ten I’ll be writing.')}
        <p>The continuous future puts us in the middle of the activity.</p>
        ${example('Μέχρι αύριο θα έχω γράψει το μήνυμα.','By tomorrow I’ll have written the message.')}
        <p>The future perfect looks back from a future point at something that will already be complete.</p>
        <h2>Spot the part that stays the same</h2>
        <p>In the last three rows, ${greek('γράψει')} stays unchanged. The form of ${link('έχω')} gives the reference point. Compare ${greek('έχω')} (now), ${greek('είχα')} (then) and ${greek('θα έχω')} (in the future).</p>
        <p>In the app, open ${link('γράφω')} and choose <b>Show advanced conjugations</b>. You’ll also find forms outside the indicative, such as the subjunctive. That’s why the app has more sections than this table.</p>`,
      question:'Which form describes a message that was already written before another past event?',
      answer:'Είχα γράψει το μήνυμα.',why:'“I had written the message.” The past perfect places the writing before a past reference point.',refs:['tense','grammar','aspect']}
  ].map(guide=>({...guide,sources:guide.refs.map(key=>sources[key])}));
};
