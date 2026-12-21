(()=>{
  const links=document.querySelectorAll('.verb-link');
  if(!links.length)return;
  const persons=['yo','tú','usted / él / ella','nosotros / nosotras','ustedes / ellos / ellas'];
  const endings={
    ar:{preterite:['é','aste','ó','amos','aron'],imperfect:['aba','abas','aba','ábamos','aban'],future:['é','ás','á','emos','án']},
    er:{preterite:['í','iste','ió','imos','ieron'],imperfect:['ía','ías','ía','íamos','ían'],future:['é','ás','á','emos','án']},
    ir:{preterite:['í','iste','ió','imos','ieron'],imperfect:['ía','ías','ía','íamos','ían'],future:['é','ás','á','emos','án']}
  };
  function pronunciation(form,source){
    if(source)return source;
    if(window.spanishPronunciation&&window.spanishPronunciation[form])return window.spanishPronunciation[form];
    return 'pronunciation unavailable';
  }
  function forms(verb){
    const ending=verb.infinitive.slice(-2),stem=verb.infinitive.slice(0,-2),rule=endings[ending];
    if(!rule)return null;
    return {present:verb.present, presentPronunciation:verb.presentPronunciation||[], preterite:rule.preterite.map(x=>stem+x), imperfect:rule.imperfect.map(x=>stem+x), future:rule.future.map(x=>verb.infinitive+x)};
  }
  function open(verb){
    const conjugations=forms(verb),modal=document.createElement('dialog');
    modal.className='verb-modal';
    modal.innerHTML='<form method="dialog"><button class="modal-close" aria-label="Close">×</button></form><h2>'+verb.infinitive+' — '+verb.meaning+'</h2><p>Five subject slots: yo, tú, usted/él/ella, nosotros/nosotras, ustedes/ellos/ellas.</p>';
    if(!conjugations)modal.insertAdjacentHTML('beforeend','<p>Conjugation preview is not available for this entry.</p>');
    else{
      const table=document.createElement('table');
      table.innerHTML='<caption>Conjugation preview</caption><thead><tr><th>Subject</th><th>Present</th><th>Preterite</th><th>Imperfect</th><th>Future</th></tr></thead>';
      const body=document.createElement('tbody');
      persons.forEach((person,i)=>{const row=document.createElement('tr');[[person,''],[conjugations.present[i]||'—',conjugations.presentPronunciation[i]],[conjugations.preterite[i],''],[conjugations.imperfect[i],''],[conjugations.future[i],'']].forEach(([value,pron])=>{const cell=document.createElement('td');cell.textContent=value;const small=document.createElement('small');small.className='written-pronunciation';small.textContent=pronunciation(value,pron);cell.append(document.createElement('br'),small);row.append(cell)});body.append(row)});
      table.append(body);modal.append(table);
      modal.insertAdjacentHTML('beforeend','<p class="verb-note">Present forms come from the chapter entry. Past and future columns use regular-pattern previews; check an advanced reference for irregular forms.</p>');
    }
    if(verb.examples.length){const list=document.createElement('ul');verb.examples.forEach(example=>{const item=document.createElement('li');item.textContent=example.es+' — '+example.en;list.append(item)});modal.insertAdjacentHTML('beforeend','<h3>Chapter examples</h3>');modal.append(list);}
    document.body.append(modal);modal.showModal();modal.addEventListener('close',()=>modal.remove());
  }
  links.forEach(link=>link.addEventListener('click',()=>open(JSON.parse(link.dataset.verb))));
})();
