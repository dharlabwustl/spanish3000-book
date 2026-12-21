(()=>{
  const face=document.getElementById('face');
  if(!face || face.dataset.chapterUrl===undefined)return;
  const cards=new Map(JSON.parse(document.getElementById('catalog').textContent).map(c=>[c.url,c]));
  const control=document.createElement('button');
  control.type='button';
  control.className='picture-hint-control';
  control.setAttribute('aria-controls','card-hint');
  const hint=document.createElement('span');
  hint.id='card-hint';
  hint.setAttribute('aria-live','polite');
  face.after(control,hint);

  let card,english;
  function display(show){
    hint.replaceChildren();
    control.setAttribute('aria-expanded',String(show));
    control.textContent=(show?'Hide ':'Show ')+(english?'English':'picture')+' hint';
    if(!show)return;
    if(english){
      const label=document.createElement('strong');
      label.textContent=card.en;
      hint.append(label,document.createElement('br'));
    }else{
      const image=document.createElement('img');
      image.className='picture-hint';
      image.alt=card.image.alt;
      image.src=card.image.file;
      hint.append(image);
    }
  }
  function update(){
    card=cards.get(face.dataset.chapterUrl);
    english=document.getElementById('direction').value==='img';
    control.hidden=!card?.image?.file || (english && !document.getElementById('know').disabled);
    display(false);
  }
  control.onkeydown=event=>{if(event.key===' ')event.stopPropagation()};
  control.onclick=()=>display(control.getAttribute('aria-expanded')!=='true');
  new MutationObserver(update).observe(face,{childList:true,attributes:true,attributeFilter:['data-chapter-url']});
  update();
})();
