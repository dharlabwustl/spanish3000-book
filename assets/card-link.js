(()=>{
  const practice=document.getElementById('practice');
  const face=document.getElementById('face');
  if(!practice||!face)return;
  const catalog=JSON.parse(document.getElementById('catalog').textContent);
  const link=document.createElement('a');
  link.hidden=true;
  link.textContent='Open this word in the chapter';
  link.setAttribute('aria-label','Open this word in the chapter page');
  face.insertAdjacentElement('afterend',link);
  function update(){
    const text=face.textContent.trim().split('\n')[0];
    const card=catalog.find(c=>c.es===text||c.en===text);
    link.hidden=!card;
    if(card)link.href=card.url;
  }
  new MutationObserver(update).observe(face,{childList:true,subtree:true,characterData:true});
  update();
})();
