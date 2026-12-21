(()=>{
  const links=document.querySelectorAll('.verb-link');
  if(!links.length)return;
  const persons=['yo','tú','usted / él / ella','nosotros / nosotras','ustedes / ellos / ellas'];
  const endings={
    ar:{preterite:['é','aste','ó','amos','aron'],imperfect:['aba','abas','aba','ábamos','aban'],future:['é','ás','á','emos','án']},
    er:{preterite:['í','iste','ió','imos','ieron'],imperfect:['ía','ías','ía','íamos','ían'],future:['é','ás','á','emos','án']},
    ir:{preterite:['í','iste','ió','imos','ieron'],imperfect:['ía','ías','ía','íamos','ían'],future:['é','ás','á','emos','án']}
  };
  // Approximate Latin American pronunciation in the book's English spelling.
  function soundOut(word){
    const known=window.spanishPronunciation?.[word];
    if(known)return known;
    const sounds={a:'ah',e:'eh',i:'ee',o:'oh',u:'oo',á:'ah',é:'eh',í:'ee',ó:'oh',ú:'oo'};
    const spelling=word.replace(/qu(?=[eiéí])/g,'k').replace(/gu(?=[eiéí])/g,'G')
      .replace(/ü/g,'u').replace(/ch/g,'C').replace(/h/g,'').replace(/ll/g,'y')
      .replace(/rr|^r/g,'R').replace(/c(?=[eiéí])|z/g,'s').replace(/c/g,'k')
      .replace(/g(?=[eiéí])|j/g,'H').replaceAll('G','g').replace(/ñ/g,'N').replace(/v/g,'b').replace(/x/g,'ks');
    const nuclei=[...spelling.matchAll(/[iu][aeoáéó]|[aeoáéó][iu]|iu|ui|[aeiouáéíóú]/g)];
    const accent=nuclei.findIndex(m=>/[áéíóú]/.test(m[0]));
    const stress=accent>=0?accent:nuclei.length-(/[aeiouns]$/.test(word)?2:1);
    const consonants=s=>s.replaceAll('C','ch').replaceAll('H','h').replaceAll('R','rr').replaceAll('N','ny');
    let start=0;
    return nuclei.map((m,i)=>{
      const end=m.index+m[0].length;
      const next=nuclei[i+1]?.index;
      const gap=spelling.slice(end,next);
      const cut=next===undefined?spelling.length:next-(/[bdfgkpt][lr]$/.test(gap)?2:Math.min(1,gap.length));
      const [a,b]=m[0];
      const vowel=!b?sounds[a]:a==='i'?'y'+sounds[b]:a==='u'?'w'+sounds[b]:sounds[a]+(b==='i'?'y':'w');
      const syllable=consonants(spelling.slice(start,m.index))+vowel+consonants(spelling.slice(end,cut));
      start=cut;
      return i===stress&&nuclei.length>1?syllable.toUpperCase():syllable;
    }).join('-');
  }
  function pronunciation(form,source){
    if(source && !/unavailable/i.test(source))return source;
    return form.split(' / ').map(group=>group.split(' ').map(soundOut).join(' ')).join(' / ');
  }

  const past={
    ser:'fui fuiste fue fuimos fueron',ir:'fui fuiste fue fuimos fueron',
    dar:'di diste dio dimos dieron',ver:'vi viste vio vimos vieron'
  };
  const strong={andar:'anduv',estar:'estuv',tener:'tuv',venir:'vin',hacer:'hic',satisfacer:'satisfic',
    poner:'pus',poder:'pud',querer:'quis',saber:'sup',decir:'dij',traer:'traj'};
  const futureStem={tener:'tendr',venir:'vendr',hacer:'har',satisfacer:'satisfar',poner:'pondr',
    poder:'podr',querer:'querr',saber:'sabr',salir:'saldr',decir:'dir'};
  function forms(verb){
    const v=verb.infinitive,stem=v.slice(0,-2),rule=endings[v.slice(-2).replace('í','i')];
    const base=Object.keys(strong).find(key=>v.endsWith(key));
    const irregular=v.endsWith('ducir')?stem.slice(0,-1)+'j':base&&v.slice(0,-base.length)+strong[base];
    let preterite=rule.preterite.map(x=>stem+x);
    if(past[v])preterite=past[v].split(' ');
    else if(irregular){
      preterite=['e','iste','o','imos',irregular.endsWith('j')?'eron':'ieron'].map(x=>irregular+x);
      preterite[2]=preterite[2].replace(/ico$/,'izo');
    }else if(v.endsWith('ar')){
      preterite[0]=preterite[0].replace(/cé$/,'qué').replace(/gé$/,'gué').replace(/zé$/,'cé').replace(/gué$/,(s)=>v.endsWith('guar')?'güé':s);
    }else if(v.endsWith('eír')){
      preterite=['eí','eíste','io','eímos','ieron'].map(x=>stem.slice(0,-1)+x);
      if(v==='sonreír')preterite[2]='sonrió';
    }else if(/([ae]er|oír|uir)$/.test(v)&&!v.endsWith('guir')){
      preterite=(v.endsWith('uir')?['í','iste','yó','imos','yeron']:['í','íste','yó','ímos','yeron']).map(x=>stem+x);
    }else if(v.endsWith('ir')){
      for(const i of [2,4]){
        if(v==='dormir')preterite[i]=preterite[i].replace('dor','dur');
        else if(/(pedir|vestir|medir|servir|sentir|mentir|vertir|ferir|gerir|seguir|herir|hervir|petir|elegir|regir|cebir|teñir|querir|expedir)$/.test(v))
          preterite[i]=preterite[i].replace(/e(?=[^aeiou]*u?i[óe])/,'i').replace('ñi','ñ');
      }
    }
    const imperfect=({ser:'era eras era éramos eran',ir:'iba ibas iba íbamos iban',ver:'veía veías veía veíamos veían'})[v]?.split(' ')||rule.imperfect.map(x=>stem+x);
    const root=v==='predecir'?null:Object.keys(futureStem).find(k=>v.endsWith(k));
    const future=rule.future.map(x=>(futureStem[root]?v.slice(0,-root.length)+futureStem[root]:v.replace('ír','ir'))+x);
    if(verb.present[0].startsWith('me ')){
      for(const tense of [preterite,imperfect,future]){
        ['me','te','se','nos','se'].forEach((p,i)=>tense[i]=p+' '+tense[i]);
      }
    }
    return {present:verb.present,presentPronunciation:verb.presentPronunciation,preterite,imperfect,future};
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
      persons.forEach((person,i)=>{const row=document.createElement('tr');[[person,''],[conjugations.present[i],conjugations.presentPronunciation[i]],[conjugations.preterite[i],''],[conjugations.imperfect[i],''],[conjugations.future[i],'']].forEach(([value,pron])=>{const cell=document.createElement('td');cell.textContent=value;const small=document.createElement('small');small.className='written-pronunciation';small.textContent=pronunciation(value,pron);cell.append(document.createElement('br'),small);row.append(cell)});body.append(row)});
      table.append(body);modal.append(table);
      modal.insertAdjacentHTML('beforeend','<p class="verb-note">Approximate pronunciation appears below each form. Capitals mark stress. Past and future forms are generated previews.</p>');
    }
    if(verb.examples.length){const list=document.createElement('ul');verb.examples.forEach(example=>{const item=document.createElement('li');item.textContent=example.es+' — '+example.en;list.append(item)});modal.insertAdjacentHTML('beforeend','<h3>Chapter examples</h3>');modal.append(list);}
    document.body.append(modal);modal.showModal();modal.addEventListener('close',()=>modal.remove());
  }
  links.forEach(link=>link.addEventListener('click',()=>open(JSON.parse(link.dataset.verb))));
})();
