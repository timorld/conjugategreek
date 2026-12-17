// Reuse the app's metadata, navigation and palette without loading the verb database.
module.exports = function renderLearn(html,page,guides,prefix){
  const guide=page.guide;
  const heading=guide.slug?'← All guides':'Learn';
  const schema={'@context':'https://schema.org','@type':guide.slug?'LearningResource':'CollectionPage',
    name:guide.title,description:page.description,url:page.url,inLanguage:['en','el'],isAccessibleForFree:true};
  if(guide.slug){
    schema.learningResourceType='Guide';
    schema.citation=guide.sources.map(([,url])=>url.replaceAll('&amp;','&'));
  }
  const head=html.split('<noscript>')[0]
    .replace(/<meta name="keywords".*?>/,'')
    .replace(/<link rel="preload".*?>/,'')
    .replace(/<script type="application\/ld\+json">.*?<\/script>/,'<script type="application/ld+json">'+JSON.stringify(schema)+'</script>');
  const nav=html.slice(html.indexOf('<button id="railToggle"'),html.indexOf('<!-- Main Content -->'))
    .replace('title="Search" class="active"','title="Search"')
    .replace('class="learn-link"','class="learn-link active" aria-current="'+(guide.slug?'location':'page')+'"')
    .replace('<div class="sidebar-header" id="sidebarHeader" role="button" tabindex="0"', '<a href="'+prefix+'" class="sidebar-header" id="sidebarHeader"')
    .replace('</div>','</a>');
  const url=g=>prefix+'learn/'+g.slug+'/';
  const card=g=>`<a class="lesson" href="${url(g)}"><span class="tag">${g.label}</span>
    <strong>${g.title}</strong><span lang="el">${g.sample}</span></a>`;
  const tools=`<section class="study"><h2>Practice</h2>
    <a href="${prefix}essential-verbs/">100 essential Greek verbs</a>
    <a href="${prefix}flashcards/">Practice with flashcards</a></section>`;
  const index=`<h1>Learn Greek verbs</h1><p class="lead">Pick a question, explore the examples and check your answer.</p>
    <div class="lessons">${guides.map(card).join('')}</div>${tools}`;
  function article(){
    const next=guides[guides.indexOf(guide)+1];
    return `<article><span class="tag">${guide.label}</span><h1>${guide.title}</h1>
      <p class="lead">${guide.intro}</p><div class="reading">${guide.body}</div>
      <section class="exercise"><h2>Try it</h2><p>${guide.question}</p>
        <details><summary>Check your answer</summary><p lang="el">${guide.answer}</p><p>${guide.why}</p></details>
      </section>
      <details class="references"><summary>Sources and further reading</summary>
        ${guide.sources.map(([label,href])=>'<a href="'+href+'">'+label+'</a>').join('')}
      </details></article>
      ${next?'<h2>Next guide</h2>'+card(next):tools}`;
  }
  const document = head+`<link rel="stylesheet" href="${prefix}learn.css">
    <noscript><style>#railToggle{display:none}</style></noscript></head>
    <body>${nav}<main class="main-content"><div class="reader">
    <nav class="crumb">${guide.slug?'<a href="../">'+heading+'</a>':heading}<noscript> · <a href="${prefix}">Home</a></noscript></nav>
    ${guide.slug?article():index}</div></main>
    <script src="${prefix}menu.js"></script></body></html>\n`;
  return document.replace(/[ \t]+$/gm, "");
};
