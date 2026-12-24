(()=>{
  'use strict';
  const root=document.getElementById('vocabulary-index');
  if(!root)return;
  const cards=JSON.parse(document.getElementById('catalog').textContent);
  const norm=s=>(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  const search=document.createElement('input');
  search.type='search';
  search.placeholder='Search Spanish, English, topic, or context';
  search.setAttribute('aria-label','Search vocabulary index');
  const filters=document.createElement('div');filters.className='index-controls';
  const view=document.createElement('select');view.setAttribute('aria-label','Index view');
  [['topic','Topics'],['pos','Part of speech'],['context','Contexts']].forEach(([v,l])=>view.add(new Option(l,v)));
  const priority=document.createElement('select');priority.setAttribute('aria-label','Curriculum priority');
  [['all','All priorities'],['core','Core (1–300)'],['high','High utility (301–1000)'],['expanding','Expanding (1001–2000)'],['advanced','Advanced (2001–3000)']].forEach(([v,l])=>priority.add(new Option(l,v)));
  filters.append(view,priority);
  const stats=document.createElement('p');stats.className='index-stats';
  const list=document.createElement('div');list.className='index-list';
  root.append(search,filters,stats,list);
  const priorityOf=c=>c.priority||(+c.id.slice(2)<=300?'core':+c.id.slice(2)<=1000?'high':+c.id.slice(2)<=2000?'expanding':'advanced');
  const values=(c,mode)=>mode==='pos'?(c.partsOfSpeech||[c.category||'Other']):mode==='context'?(c.contexts||[]):(c.topics||[]);
  function render(){
    const mode=view.value, query=norm(search.value), wanted=priority.value;
    const matches=cards.filter(c=>{
      const hay=norm([c.es,c.en,c.category,...(c.topics||[]),...(c.contexts||[])].join(' '));
      return (!query||hay.includes(query))&&(wanted==='all'||priorityOf(c)===wanted);
    });
    const groups=new Map();
    for(const c of matches)for(const value of values(c,mode)){if(!groups.has(value))groups.set(value,[]);groups.get(value).push(c)}
    const ordered=[...groups].sort((a,b)=>a[0].localeCompare(b[0]));
    stats.textContent=`${matches.length} matching words · ${ordered.length} ${mode==='pos'?'parts of speech':mode==='context'?'contexts':'topics'}`;
    list.replaceChildren();
    if(!matches.length){list.textContent='No vocabulary matches. Try a broader search or priority.';return}
    for(const [group,items] of ordered){
      const section=document.createElement('section');section.className='index-group';
      const h=document.createElement('h2');h.textContent=`${group} (${items.length})`;section.append(h);
      const grid=document.createElement('div');grid.className='index-cards';
      for(const c of items.sort((a,b)=>a.id.localeCompare(b.id))){
        const item=document.createElement('div');item.className='index-card';
        const a=document.createElement('a');a.href=c.url;a.textContent=c.es;
        const meaning=document.createElement('span');meaning.textContent=` — ${c.en}`;
        const meta=document.createElement('small');meta.textContent=`${c.category||'Vocabulary'} · ${c.priorityLabel||priorityOf(c)} · Chapter ${c.chapter}`;
        item.append(a,meaning,meta);grid.append(item);
      }
      section.append(grid);list.append(section);
    }
  }
  search.oninput=priority.onchange=view.onchange=render;render();
})();
