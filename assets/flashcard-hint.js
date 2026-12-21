(()=>{
  const face=document.getElementById('face'),direction=document.getElementById('direction');
  if(!face||!direction)return;
  const catalog=JSON.parse(document.getElementById('catalog').textContent);
  const control=document.createElement('button');
  const image=document.createElement('img');
  control.type='button';control.className='picture-hint-control';
  image.className='picture-hint';image.alt='';image.hidden=true;
  face.insertAdjacentElement('afterend',control);control.insertAdjacentElement('afterend',image);
  let currentImage='';
  function update(){
    const text=face.textContent.trim().split('\n')[0];
    const card=catalog.find(c=>c.es===text||c.en===text);
    const available=direction.value!=='img'&&card?.image?.file;
    currentImage=available?card.image.file:'';
    image.hidden=true;image.removeAttribute('src');control.hidden=!available;
    if(available){control.textContent='Show picture hint';control.setAttribute('aria-expanded','false');image.alt=card.image.alt;}
  }
  control.onclick=()=>{
    if(!currentImage)return;
    const shown=!image.hidden;
    if(!shown)image.src=currentImage;
    image.hidden=shown;control.textContent=shown?'Show picture hint':'Hide picture hint';control.setAttribute('aria-expanded',String(!shown));
  };
  direction.addEventListener('change',update);
  new MutationObserver(update).observe(face,{childList:true,subtree:true,characterData:true});
  update();
})();
