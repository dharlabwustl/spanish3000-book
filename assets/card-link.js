(()=>{
  // Let the chapter select its own entry, even for offline file URLs.
  const entry=new URLSearchParams(location.search).get('word');
  if(window!==window.top && /^SP\d{4}$/.test(entry)){
    const heading=document.querySelector('article > h2#'+entry);
    const article=document.querySelector('article');
    if(heading){
      const nodes=[heading];
      for(let node=heading.nextElementSibling;node&&!node.matches('h1,h2,h3,hr');node=node.nextElementSibling){
        nodes.push(node);
      }
      article.replaceChildren(...nodes);
    }else{
      article.textContent='This word was not found in the chapter.';
    }
    document.body.classList.add('word-preview');
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!document.querySelector('dialog[open]')){
        event.preventDefault();
        parent.postMessage('close-word-preview','*');
      }
    });
    return;
  }

  const face=document.getElementById('face');
  if(!face||face.dataset.chapterUrl===undefined)return;
  const link=document.createElement('button');
  link.type='button';
  link.className='word-link';
  link.textContent='Open this word in the chapter';
  link.setAttribute('aria-haspopup','dialog');
  face.insertAdjacentElement('afterend',link);
  // Keep the practice panel's Space shortcut from flipping the card.
  link.onkeydown=event=>{if(event.key===' ')event.stopPropagation()};
  function update(){link.hidden=!face.dataset.chapterUrl}
  update();
  new MutationObserver(update).observe(face,{attributes:true,attributeFilter:['data-chapter-url']});

  const dialog=document.createElement('dialog');
  dialog.className='word-dialog';
  dialog.setAttribute('aria-label','Chapter entry');
  const close=document.createElement('button');
  close.textContent='Close ×';
  close.onclick=()=>dialog.close();
  const frame=document.createElement('iframe');
  frame.title='Word details from the chapter';
  dialog.append(close,frame);
  document.body.append(dialog);
  dialog.onclose=()=>frame.removeAttribute('src');
  dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
  window.addEventListener('message',event=>{
    if(dialog.open&&event.source===frame.contentWindow&&event.data==='close-word-preview')dialog.close();
  });
  link.onclick=()=>{
    const [chapter,id]=face.dataset.chapterUrl.split('#');
    frame.src=chapter+'?word='+encodeURIComponent(id);
    dialog.showModal();
  };
})();
